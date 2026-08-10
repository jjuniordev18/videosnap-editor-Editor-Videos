import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../stations/station_model.dart';

class MapState {
  final List<Station> stations;
  final Station? selectedStation;
  final bool isLoading;
  final String? connectorFilter;
  final double? minPowerFilter;
  final bool? freeOnlyFilter;

  MapState({
    this.stations = const [],
    this.selectedStation,
    this.isLoading = false,
    this.connectorFilter,
    this.minPowerFilter,
    this.freeOnlyFilter,
  });

  MapState copyWith({
    List<Station>? stations,
    Station? selectedStation,
    bool? isLoading,
    String? connectorFilter,
    double? minPowerFilter,
    bool? freeOnlyFilter,
  }) {
    return MapState(
      stations: stations ?? this.stations,
      selectedStation: selectedStation ?? this.selectedStation,
      isLoading: isLoading ?? this.isLoading,
      connectorFilter: connectorFilter ?? this.connectorFilter,
      minPowerFilter: minPowerFilter ?? this.minPowerFilter,
      freeOnlyFilter: freeOnlyFilter ?? this.freeOnlyFilter,
    );
  }
}

class MapStateNotifier extends StateNotifier<MapState> {
  MapStateNotifier() : super(MapState());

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
    state = state.copyWith(connectorFilter: connector);
  }

  void setMinPowerFilter(double? minPower) {
    state = state.copyWith(minPowerFilter: minPower);
  }

  void setFreeOnlyFilter(bool? freeOnly) {
    state = state.copyWith(freeOnlyFilter: freeOnly);
  }

  void clearFilters() {
    state = state.copyWith(
      connectorFilter: null,
      minPowerFilter: null,
      freeOnlyFilter: null,
    );
  }
}

final mapStateProvider =
    StateNotifierProvider<MapStateNotifier, MapState>((ref) {
  return MapStateNotifier();
});
