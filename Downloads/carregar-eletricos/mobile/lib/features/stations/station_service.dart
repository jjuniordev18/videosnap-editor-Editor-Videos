import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import 'station_model.dart';

final stationServiceProvider = Provider<StationService>((ref) {
  return StationService(ref.read(apiClientProvider));
});

class StationService {
  final ApiClient _api;

  StationService(this._api);

  Future<List<Station>> getStationsByBbox({
    required double minLat,
    required double minLng,
    required double maxLat,
    required double maxLng,
  }) async {
    try {
      final response = await _api.get(
        '/stations/bbox',
        queryParameters: {
          'minLat': minLat,
          'minLng': minLng,
          'maxLat': maxLat,
          'maxLng': maxLng,
        },
      );
      final data = response.data['data'] as List;
      return data.map((json) => Station.fromJson(json)).toList();
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao buscar estacoes');
    }
  }

  Future<List<Station>> getNearbyStations({
    required double lat,
    required double lng,
    int limit = 20,
  }) async {
    try {
      final response = await _api.get(
        '/stations/nearby',
        queryParameters: {'lat': lat, 'lng': lng, 'limit': limit},
      );
      final data = response.data['data'] as List;
      return data.map((json) => Station.fromJson(json)).toList();
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao buscar estacoes proximas');
    }
  }

  Future<Station> getStationById(String id) async {
    try {
      final response = await _api.get('/stations/$id');
      return Station.fromJson(response.data);
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao buscar estacao');
    }
  }

  Future<List<Station>> searchStations({
    double? lat,
    double? lng,
    double? radius,
    String? connector,
    double? minPower,
    String? status,
    String? acesso,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final params = <String, dynamic>{
        'page': page,
        'limit': limit,
      };
      if (lat != null) params['lat'] = lat;
      if (lng != null) params['lng'] = lng;
      if (radius != null) params['radius'] = radius;
      if (connector != null) params['connector'] = connector;
      if (minPower != null) params['minPower'] = minPower;
      if (status != null) params['status'] = status;
      if (acesso != null) params['acesso'] = acesso;

      final response = await _api.get('/stations', queryParameters: params);
      final data = response.data['data'] as List;
      return data.map((json) => Station.fromJson(json)).toList();
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao buscar estacoes');
    }
  }

  Future<Station> createStation({
    required String nome,
    required String endereco,
    required String cidade,
    required String estado,
    String cep = '',
    required double latitude,
    required double longitude,
    String tipoLocal = 'comercial',
    String acesso = 'publico',
    String horarioFunc = '24h',
    required List<Map<String, dynamic>> connectors,
  }) async {
    try {
      final response = await _api.post('/stations', data: {
        'nome': nome,
        'endereco': endereco,
        'cidade': cidade,
        'estado': estado,
        'cep': cep,
        'latitude': latitude,
        'longitude': longitude,
        'tipoLocal': tipoLocal,
        'acesso': acesso,
        'horarioFunc': horarioFunc,
        'fonteDado': 'cadastro_manual',
        'connectors': connectors,
      });
      return Station.fromJson(response.data);
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao criar estacao');
    }
  }
}
