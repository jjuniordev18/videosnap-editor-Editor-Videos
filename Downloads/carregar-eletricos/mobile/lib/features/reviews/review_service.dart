import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../auth/auth_service.dart';
import '../stations/station_model.dart';

class ReviewModel {
  final String id;
  final int nota;
  final String? comentario;
  final DateTime createdAt;
  final UserModel? usuario;

  ReviewModel({
    required this.id,
    required this.nota,
    this.comentario,
    required this.createdAt,
    this.usuario,
  });

  factory ReviewModel.fromJson(Map<String, dynamic> json) {
    return ReviewModel(
      id: json['id'],
      nota: json['nota'],
      comentario: json['comentario'],
      createdAt: DateTime.parse(json['createdAt']),
      usuario: json['usuario'] != null
          ? UserModel.fromJson(json['usuario'])
          : null,
    );
  }
}

class ReviewService {
  final ApiClient _api;

  ReviewService(this._api);

  Future<List<ReviewModel>> getStationReviews(String stationId) async {
    try {
      final response = await _api.get('/stations/$stationId/reviews');
      final data = response.data['data'] as List;
      return data.map((json) => ReviewModel.fromJson(json)).toList();
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao buscar avaliacoes');
    }
  }

  Future<ReviewModel> createReview({
    required String stationId,
    required int nota,
    String? comentario,
  }) async {
    try {
      final response = await _api.post(
        '/stations/$stationId/reviews',
        data: {
          'nota': nota,
          if (comentario != null && comentario.isNotEmpty)
            'comentario': comentario,
        },
      );
      return ReviewModel.fromJson(response.data);
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao criar avaliacao');
    }
  }

  Future<void> deleteReview(String reviewId) async {
    try {
      await _api.delete('/reviews/$reviewId');
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao excluir avaliacao');
    }
  }
}

final reviewServiceProvider = Provider<ReviewService>((ref) {
  return ReviewService(ref.read(apiClientProvider));
});

final stationReviewsProvider =
    FutureProvider.family<List<ReviewModel>, String>((ref, stationId) {
  final service = ref.read(reviewServiceProvider);
  return service.getStationReviews(stationId);
});
