import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import '../stations/station_model.dart';

class MapState {
  final List<Station> stations;
  final Station? selectedStation;
  final bool isLoading;
  final String? connectorFilter;
  final double? minPowerFilter;
  final bool? freeOnlyFilter;
  final LatLng? pendingMarkerPosition;

  const MapState({
    this.stations = const [],
    this.selectedStation,
    this.isLoading = false,
    this.connectorFilter,
    this.minPowerFilter,
    this.freeOnlyFilter,
    this.pendingMarkerPosition,
  });

  MapState copyWith({
    List<Station>? stations,
    Station? selectedStation,
    bool? isLoading,
    String? connectorFilter,
    double? minPowerFilter,
    bool? freeOnlyFilter,
    bool clearConnectorFilter = false,
    bool clearMinPowerFilter = false,
    bool clearFreeOnlyFilter = false,
    LatLng? pendingMarkerPosition,
    bool clearPendingMarker = false,
  }) {
    return MapState(
      stations: stations ?? this.stations,
      selectedStation: selectedStation ?? this.selectedStation,
      isLoading: isLoading ?? this.isLoading,
      connectorFilter:
          clearConnectorFilter ? null : (connectorFilter ?? this.connectorFilter),
      minPowerFilter:
          clearMinPowerFilter ? null : (minPowerFilter ?? this.minPowerFilter),
      freeOnlyFilter:
          clearFreeOnlyFilter ? null : (freeOnlyFilter ?? this.freeOnlyFilter),
      pendingMarkerPosition:
          clearPendingMarker ? null : (pendingMarkerPosition ?? this.pendingMarkerPosition),
    );
  }
}

class MapStateNotifier extends StateNotifier<MapState> {
  MapStateNotifier() : super(const MapState());

  void setStations(List<Station> stations) {
    state = state.copyWith(stations: stations);
  }

  void selectStation(Station? station) {
    state = state.copyWith(selectedStation: station);
  }

  void setLoading(bool loading) {
    state = state.copyWith(isLoading: loading);
  }

  void setConnectorFilter(String? connector) {
    state = state.copyWith(
      connectorFilter: connector,
      clearConnectorFilter: connector == null,
    );
  }

  void setMinPowerFilter(double? minPower) {
    state = state.copyWith(
      minPowerFilter: minPower,
      clearMinPowerFilter: minPower == null,
    );
  }

  void setFreeOnlyFilter(bool? freeOnly) {
    state = state.copyWith(
      freeOnlyFilter: freeOnly,
      clearFreeOnlyFilter: freeOnly == null,
    );
  }

  void clearFilters() {
    state = state.copyWith(
      clearConnectorFilter: true,
      clearMinPowerFilter: true,
      clearFreeOnlyFilter: true,
    );
  }

  void setPendingMarker(LatLng? position) {
    state = state.copyWith(
      pendingMarkerPosition: position,
      clearPendingMarker: position == null,
    );
  }
}

final mapStateProvider =
    StateNotifierProvider<MapStateNotifier, MapState>((ref) {
  return MapStateNotifier();
});
