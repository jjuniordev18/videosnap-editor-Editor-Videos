import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import '../../core/constants.dart';
import '../../core/cache_service.dart';
import '../../core/location_service.dart';
import '../../core/theme.dart';
import '../../core/widgets/friendly_error.dart';
import '../stations/station_model.dart';
import '../stations/station_service.dart';
import '../search/search_screen.dart';
import '../lgpd/location_consent_dialog.dart';
import 'map_controller.dart';
import 'widgets/station_marker.dart';
import 'widgets/station_bottom_sheet.dart';
import 'widgets/filter_bottom_sheet.dart';
import 'widgets/add_station_bottom_sheet.dart';

class MapScreen extends ConsumerStatefulWidget {
  const MapScreen({super.key});

  @override
  ConsumerState<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends ConsumerState<MapScreen> {
  final _mapController = MapController();
  final _locationService = LocationService();
  final _cache = CacheService();
  LatLng? _currentPosition;
  bool _isLoading = true;
  bool _mapReady = false;
  String? _error;
  bool _isOffline = false;
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    _cache.init();
    _initLocation();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  void _onMapReady() {
    _mapReady = true;
    if (_currentPosition != null) {
      _mapController.move(_currentPosition!, AppConstants.defaultZoom);
    }
  }

  Future<void> _initLocation() async {
    final locationConsented = await LocationConsentDialog.showIfNeeded(
      context,
      ref,
    );

    if (!mounted) return;

    if (!locationConsented) {
      setState(() {
        _currentPosition = const LatLng(
          AppConstants.defaultLat,
          AppConstants.defaultLng,
        );
        _isLoading = false;
      });
      _loadStations();
      return;
    }

    final location = await _locationService.getCurrentLocation();

    if (!mounted) return;

    setState(() {
      _currentPosition = location ?? const LatLng(
        AppConstants.defaultLat,
        AppConstants.defaultLng,
      );
      _isLoading = false;
    });

    if (location != null && _mapReady) {
      _mapController.move(location, AppConstants.defaultZoom);
    }
    _loadStations();
  }

  Future<void> _loadStations() async {
    if (_currentPosition == null) return;

    ref.read(mapStateProvider.notifier).setLoading(true);
    if (mounted) setState(() => _error = null);

    try {
      final stationService = ref.read(stationServiceProvider);
      final stations = await stationService.getNearbyStations(
        lat: _currentPosition!.latitude,
        lng: _currentPosition!.longitude,
        limit: 50,
      );

      if (!mounted) return;

      await _cache.cacheStations(stations);
      setState(() => _isOffline = false);

      _applyFilters(stations);
    } catch (e) {
      if (!mounted) return;

      final cached = _cache.getCachedStations();
      if (cached != null && cached.isNotEmpty) {
        setState(() {
          _isOffline = true;
          _error = null;
        });
        _applyFilters(cached);
      } else {
        setState(() {
          _error = FriendlyErrorWidget.translateError(e);
        });
      }
    } finally {
      ref.read(mapStateProvider.notifier).setLoading(false);
    }
  }

  void _applyFilters(List<Station> stations) {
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
  }

  void _onMapTap(TapPosition tapPosition, LatLng latLng) {
    ref.read(mapStateProvider.notifier).selectStation(null);
    ref.read(mapStateProvider.notifier).setPendingMarker(latLng);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => AddStationBottomSheet(position: latLng),
    ).then((_) {
      ref.read(mapStateProvider.notifier).setPendingMarker(null);
    });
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

  void _openSearch() {
    Navigator.of(context).push(
      MaterialPageRoute(
        fullscreenDialog: true,
        builder: (_) => SearchScreen(
          onSelected: (position, label) {
            if (_mapReady) _mapController.move(position, 14);
            _currentPosition = position;
            _loadStations();
          },
        ),
      ),
    );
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
                    minZoom: 3,
                    maxZoom: 18,
                    onTap: _onMapTap,
                    onPositionChanged: (position, hasGesture) {
                      if (!hasGesture) return;
                      _debounce?.cancel();
                      _debounce = Timer(const Duration(milliseconds: 500), () {
                        _loadStations();
                      });
                    },
                    onMapReady: _onMapReady,
                  ),
                  children: [
                    TileLayer(
                      urlTemplate: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
                      subdomains: const ['a', 'b', 'c', 'd'],
                      userAgentPackageName: 'com.chargemap.brasil',
                    ),
                    MarkerLayer(
                      markers: _buildMarkers(mapState.stations),
                    ),
                    if (mapState.pendingMarkerPosition != null)
                      MarkerLayer(
                        markers: [
                          Marker(
                            point: mapState.pendingMarkerPosition!,
                            width: 50,
                            height: 50,
                            child: GestureDetector(
                              onTap: () {},
                              child: Container(
                                decoration: BoxDecoration(
                                  color: Colors.green,
                                  shape: BoxShape.circle,
                                  border: Border.all(color: Colors.white, width: 3),
                                  boxShadow: [
                                    BoxShadow(
                                      color: Colors.black.withValues(alpha: 0.3),
                                      blurRadius: 6,
                                      offset: const Offset(0, 3),
                                    ),
                                  ],
                                ),
                                child: const Icon(
                                  Icons.add_location,
                                  color: Colors.white,
                                  size: 28,
                                ),
                              ),
                            ),
                          ),
                        ],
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
                if (_isOffline)
                  Positioned(
                    top: MediaQuery.of(context).padding.top + 8,
                    left: 16,
                    right: 16,
                    child: Card(
                      color: Colors.orange.shade100,
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 8,
                        ),
                        child: Row(
                          children: [
                            Icon(Icons.cloud_off, color: Colors.orange.shade700, size: 20),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                'Modo offline - mostrando dados salvos',
                                style: TextStyle(
                                  color: Colors.orange.shade900,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                if (_error != null && !_isOffline)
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
                          style: TextStyle(color: Colors.red.shade900, fontSize: 13),
                        ),
                      ),
                    ),
                  ),
                Positioned(
                  top: MediaQuery.of(context).padding.top + 8,
                  left: 16,
                  right: 16,
                  child: GestureDetector(
                    onTap: _openSearch,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(12),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.1),
                            blurRadius: 8,
                            offset: const Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.search, color: Colors.grey.shade500),
                          const SizedBox(width: 12),
                          Text(
                            'Buscar cidade ou endereco...',
                            style: TextStyle(color: Colors.grey.shade500),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                Positioned(
                  top: MediaQuery.of(context).padding.top + 68,
                  right: 16,
                  child: Column(
                    children: [
                      _buildMapButton(
                        icon: Icons.filter_list,
                        onTap: _showFilters,
                      ),
                      const SizedBox(height: 8),
                      _buildMapButton(
                        icon: Icons.add,
                        onTap: () {
                          if (_mapReady) {
                            final currentZoom = _mapController.camera.zoom;
                            _mapController.move(
                              _mapController.camera.center,
                              (currentZoom + 1).clamp(3.0, 18.0),
                            );
                          }
                        },
                      ),
                      const SizedBox(height: 8),
                      _buildMapButton(
                        icon: Icons.remove,
                        onTap: () {
                          if (_mapReady) {
                            final currentZoom = _mapController.camera.zoom;
                            _mapController.move(
                              _mapController.camera.center,
                              (currentZoom - 1).clamp(3.0, 18.0),
                            );
                          }
                        },
                      ),
                      const SizedBox(height: 8),
                      _buildMapButton(
                        icon: Icons.my_location,
                        onTap: () {
                          if (_currentPosition != null && _mapReady) {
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
    if (!_mapReady) return _buildClusterMarkers(stations);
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

      if (cluster.stations.length > 1) {
        final avgLat = cluster.stations
            .map((s) => s.latitude)
            .reduce((a, b) => a + b) /
            cluster.stations.length;
        final avgLng = cluster.stations
            .map((s) => s.longitude)
            .reduce((a, b) => a + b) /
            cluster.stations.length;
        cluster.center = LatLng(avgLat, avgLng);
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
            if (_mapReady) _mapController.move(cluster.center, 14);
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
  LatLng center;
  final List<Station> stations;

  _Cluster({required this.center, required this.stations});
}
