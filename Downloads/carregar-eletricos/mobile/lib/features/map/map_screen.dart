import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import '../../core/constants.dart';
import '../../core/location_service.dart';
import '../../core/theme.dart';
import '../stations/station_model.dart';
import '../stations/station_service.dart';
import '../lgpd/location_consent_dialog.dart';
import 'map_controller.dart';
import 'widgets/station_marker.dart';
import 'widgets/station_bottom_sheet.dart';
import 'widgets/filter_bottom_sheet.dart';

class MapScreen extends ConsumerStatefulWidget {
  const MapScreen({super.key});

  @override
  ConsumerState<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends ConsumerState<MapScreen> {
  final _mapController = MapController();
  final _locationService = LocationService();
  LatLng? _currentPosition;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _initLocation();
  }

  Future<void> _initLocation() async {
    // Verificar consentimento LGPD antes de acessar localizacao
    final locationConsented = await LocationConsentDialog.showIfNeeded(
      context,
      ref,
    );

    if (!locationConsented) {
      setState(() {
        _currentPosition = const LatLng(
          AppConstants.defaultLat,
          AppConstants.defaultLng,
        );
        _isLoading = false;
      });
      return;
    }

    final location = await _locationService.getCurrentLocation();
    setState(() {
      _currentPosition = location ?? const LatLng(
        AppConstants.defaultLat,
        AppConstants.defaultLng,
      );
      _isLoading = false;
    });

    if (location != null) {
      _mapController.move(location, AppConstants.defaultZoom);
      _loadStations();
    }
  }

  Future<void> _loadStations() async {
    if (_currentPosition == null) return;

    setState(() {
      ref.read(mapStateProvider.notifier).setLoading(true);
    });

    try {
      final stationService = ref.read(stationServiceProvider);
      final stations = await stationService.getNearbyStations(
        lat: _currentPosition!.latitude,
        lng: _currentPosition!.longitude,
        limit: 50,
      );

      final mapState = ref.read(mapStateProvider);
      var filtered = stations;

      if (mapState.connectorFilter != null) {
        filtered = filtered
            .where((s) => s.connectors
                .any((c) => c.tipoConector == mapState.connectorFilter))
            .toList();
      }

      if (mapState.minPowerFilter != null) {
        filtered = filtered
            .where((s) => s.connectors
                .any((c) => c.potenciaKw >= mapState.minPowerFilter!))
            .toList();
      }

      if (mapState.freeOnlyFilter == true) {
        filtered = filtered
            .where((s) => s.connectors.any((c) => !c.pago))
            .toList();
      }

      ref.read(mapStateProvider.notifier).setStations(filtered);
    } catch (e) {
      setState(() {
        _error = e.toString();
      });
    } finally {
      ref.read(mapStateProvider.notifier).setLoading(false);
    }
  }

  void _onMapTap(TapPosition tapPosition, LatLng latLng) {
    ref.read(mapStateProvider.notifier).selectStation(null);
  }

  void _onMarkerTap(Station station) {
    ref.read(mapStateProvider.notifier).selectStation(station);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => StationBottomSheet(station: station),
    );
  }

  void _showFilters() async {
    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => const FilterBottomSheet(),
    );
    _loadStations();
  }

  @override
  Widget build(BuildContext context) {
    final mapState = ref.watch(mapStateProvider);

    return Scaffold(
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Stack(
              children: [
                FlutterMap(
                  mapController: _mapController,
                  options: MapOptions(
                    initialCenter: _currentPosition ?? const LatLng(
                      AppConstants.defaultLat,
                      AppConstants.defaultLng,
                    ),
                    initialZoom: AppConstants.defaultZoom,
                    onTap: _onMapTap,
                    onPositionChanged: (position, hasGesture) {
                      if (hasGesture) {
                        _loadStations();
                      }
                    },
                  ),
                  children: [
                    TileLayer(
                      urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                      userAgentPackageName: 'com.chargemap.brasil',
                    ),
                    MarkerLayer(
                      markers: _buildMarkers(mapState.stations),
                    ),
                    if (_currentPosition != null)
                      MarkerLayer(
                        markers: [
                          Marker(
                            point: _currentPosition!,
                            width: 40,
                            height: 40,
                            child: const Icon(
                              Icons.my_location,
                              color: Colors.blue,
                              size: 40,
                            ),
                          ),
                        ],
                      ),
                  ],
                ),
                if (_error != null)
                  Positioned(
                    top: MediaQuery.of(context).padding.top + 8,
                    left: 16,
                    right: 16,
                    child: Card(
                      color: Colors.red.shade100,
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Text(
                          _error!,
                          style: TextStyle(color: Colors.red.shade900),
                        ),
                      ),
                    ),
                  ),
                Positioned(
                  top: MediaQuery.of(context).padding.top + 8,
                  right: 16,
                  child: Column(
                    children: [
                      _buildMapButton(
                        icon: Icons.filter_list,
                        onTap: _showFilters,
                      ),
                      const SizedBox(height: 8),
                      _buildMapButton(
                        icon: Icons.my_location,
                        onTap: () {
                          if (_currentPosition != null) {
                            _mapController.move(
                              _currentPosition!,
                              AppConstants.defaultZoom,
                            );
                          }
                        },
                      ),
                    ],
                  ),
                ),
                if (mapState.isLoading)
                  const Positioned(
                    bottom: 16,
                    left: 0,
                    right: 0,
                    child: Center(child: CircularProgressIndicator()),
                  ),
              ],
            ),
      floatingActionButton: FloatingActionButton(
        onPressed: _loadStations,
        child: const Icon(Icons.refresh),
      ),
    );
  }

  List<Marker> _buildMarkers(List<Station> stations) {
    final zoom = _mapController.camera.zoom;

    if (zoom < AppConstants.clusterZoomThreshold) {
      return _buildClusterMarkers(stations);
    }

    return stations.map((station) {
      return Marker(
        point: LatLng(station.latitude, station.longitude),
        width: 40,
        height: 40,
        child: GestureDetector(
          onTap: () => _onMarkerTap(station),
          child: StationMarker(station: station),
        ),
      );
    }).toList();
  }

  List<Marker> _buildClusterMarkers(List<Station> stations) {
    final clusters = <_Cluster>[];
    final assigned = List<bool>.filled(stations.length, false);

    for (var i = 0; i < stations.length; i++) {
      if (assigned[i]) continue;

      final cluster = _Cluster(
        center: LatLng(stations[i].latitude, stations[i].longitude),
        stations: [stations[i]],
      );

      for (var j = i + 1; j < stations.length; j++) {
        if (assigned[j]) continue;
        final dist = Distance();
        if (dist(
          cluster.center,
          LatLng(stations[j].latitude, stations[j].longitude),
        ) < 500) {
          cluster.stations.add(stations[j]);
          assigned[j] = true;
        }
      }

      assigned[i] = true;
      clusters.add(cluster);
    }

    return clusters.map((cluster) {
      return Marker(
        point: cluster.center,
        width: 44,
        height: 44,
        child: GestureDetector(
          onTap: () {
            _mapController.move(cluster.center, 14);
          },
          child: Container(
            decoration: BoxDecoration(
              color: cluster.stations.length > 1
                  ? AppTheme.primaryColor
                  : AppTheme.getConnectorColor(
                      cluster.stations.first.connectors.isNotEmpty
                          ? cluster.stations.first.connectors.first.tipoConector
                          : 'OUTRO',
                    ),
              shape: BoxShape.circle,
              border: Border.all(color: Colors.white, width: 2),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.3),
                  blurRadius: 4,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: Center(
              child: Text(
                '${cluster.stations.length}',
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  fontSize: 14,
                ),
              ),
            ),
          ),
        ),
      );
    }).toList();
  }

  Widget _buildMapButton({
    required IconData icon,
    required VoidCallback onTap,
  }) {
    return FloatingActionButton.small(
      heroTag: null,
      onPressed: onTap,
      backgroundColor: Colors.white,
      foregroundColor: AppTheme.primaryColor,
      child: Icon(icon),
    );
  }
}

class _Cluster {
  final LatLng center;
  final List<Station> stations;

  _Cluster({required this.center, required this.stations});
}
