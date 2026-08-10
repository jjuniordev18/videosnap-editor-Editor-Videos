import 'dart:convert';
import 'package:hive_flutter/hive_flutter.dart';
import '../features/stations/station_model.dart';

class CacheService {
  static const _stationsBox = 'cached_stations';
  static const _settingsBox = 'app_settings';
  static const _favoritesKey = 'favorites';

  Box? _stationsBoxRef;
  Box? _settingsBoxRef;

  Box get _stations {
    if (_stationsBoxRef == null || !_stationsBoxRef!.isOpen) {
      _stationsBoxRef = Hive.box(_stationsBox);
    }
    return _stationsBoxRef!;
  }

  Box get _settings {
    if (_settingsBoxRef == null || !_settingsBoxRef!.isOpen) {
      _settingsBoxRef = Hive.box(_settingsBox);
    }
    return _settingsBoxRef!;
  }

  Future<void> init() async {
    _stationsBoxRef = await Hive.openBox(_stationsBox);
    _settingsBoxRef = await Hive.openBox(_settingsBox);
  }

  // Estacoes
  Future<void> cacheStations(List<Station> stations) async {
    final jsonList = stations.map((s) => {
      'id': s.id,
      'nome': s.nome,
      'endereco': s.endereco,
      'cidade': s.cidade,
      'estado': s.estado,
      'cep': s.cep,
      'latitude': s.latitude,
      'longitude': s.longitude,
      'tipoLocal': s.tipoLocal,
      'acesso': s.acesso,
      'horarioFunc': s.horarioFunc,
      'status': s.status,
      'fonteDado': s.fonteDado,
      'verificado': s.verificado,
      'operadorId': s.operadorId,
      'operador': s.operador != null ? {
        'id': s.operador!.id,
        'nome': s.operador!.nome,
        'logoUrl': s.operador!.logoUrl,
      } : null,
      'connectors': s.connectors.map((c) => {
        'id': c.id,
        'tipoConector': c.tipoConector,
        'potenciaKw': c.potenciaKw,
        'quantidade': c.quantidade,
        'pago': c.pago,
        'precoKwh': c.precoKwh,
      }).toList(),
      'totalAvaliacoes': s.totalAvaliacoes,
      'mediaNota': s.mediaNota,
      'distance': s.distance,
    }).toList();

    await _stations.put('all', jsonEncode(jsonList));
    await _stations.put('timestamp', DateTime.now().toIso8601String());
  }

  List<Station>? getCachedStations() {
    if (!_stations.isOpen) return null;
    final data = _stations.get('all');
    if (data == null) return null;

    try {
      final jsonList = jsonDecode(data as String) as List;
      return jsonList.map((json) => Station.fromJson(json)).toList();
    } catch (_) {
      return null;
    }
  }

  DateTime? getCacheTimestamp() {
    if (!_stations.isOpen) return null;
    final ts = _stations.get('timestamp');
    if (ts == null) return null;
    return DateTime.tryParse(ts as String);
  }

  bool isCacheExpired({Duration maxAge = const Duration(hours: 2)}) {
    final timestamp = getCacheTimestamp();
    if (timestamp == null) return true;
    return DateTime.now().difference(timestamp) > maxAge;
  }

  // Favoritos
  List<String> getFavoriteIds() {
    if (!_settings.isOpen) return [];
    final data = _settings.get(_favoritesKey);
    if (data == null) return [];
    return List<String>.from(jsonDecode(data as String));
  }

  Future<void> toggleFavorite(String stationId) async {
    final favorites = getFavoriteIds();
    if (favorites.contains(stationId)) {
      favorites.remove(stationId);
    } else {
      favorites.add(stationId);
    }
    await _settings.put(_favoritesKey, jsonEncode(favorites));
  }

  bool isFavorite(String stationId) {
    return getFavoriteIds().contains(stationId);
  }

  // Onboarding
  bool hasSeenOnboarding() {
    if (!_settings.isOpen) return false;
    return _settings.get('onboarding_seen', defaultValue: false) == true;
  }

  Future<void> markOnboardingSeen() async {
    await _settings.put('onboarding_seen', true);
  }
}
