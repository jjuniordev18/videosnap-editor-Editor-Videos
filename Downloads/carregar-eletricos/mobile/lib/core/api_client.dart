import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'constants.dart';

class ApiClient {
  late final Dio _dio;
  final FlutterSecureStorage _storage;

  ApiClient({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage() {
    _dio = Dio(BaseOptions(
      baseUrl: '${ApiConstants.apiBaseUrl}${ApiConstants.apiVersion}',
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
      headers: {'Content-Type': 'application/json'},
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: _onRequest,
      onError: _onError,
    ));
  }

  Future<void> _onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final token = await _storage.read(key: AppConstants.tokenKey);
    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }

  void _onError(DioException err, ErrorInterceptorHandler handler) {
    final message = _handleError(err);
    handler.next(DioException(
      requestOptions: err.requestOptions,
      error: message,
      message: message,
      type: err.type,
      response: err.response,
    ));
  }

  String _handleError(DioException err) {
    switch (err.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Tempo de conexao esgotado';
      case DioExceptionType.connectionError:
        return 'Sem conexao com a internet';
      case DioExceptionType.badResponse:
        final statusCode = err.response?.statusCode;
        final data = err.response?.data;
        if (data is Map && data.containsKey('message')) {
          return data['message'];
        }
        if (statusCode == 401) return 'Sessao expirada, faca login novamente';
        if (statusCode == 403) return 'Acesso negado';
        if (statusCode == 404) return 'Recurso nao encontrado';
        if (statusCode == 409) return 'Conflito: recurso ja existe';
        if (statusCode == 422) return 'Dados invalidos';
        if (statusCode != null && statusCode >= 500) {
          return 'Erro no servidor ($statusCode)';
        }
        return 'Erro desconhecido ($statusCode)';
      case DioExceptionType.cancel:
        return 'Requisicao cancelada';
      default:
        return 'Erro de conexao';
    }
  }

  Dio get dio => _dio;

  Future<Response> get(String path, {Map<String, dynamic>? queryParameters}) {
    return _dio.get(path, queryParameters: queryParameters);
  }

  Future<Response> post(String path, {dynamic data}) {
    return _dio.post(path, data: data);
  }

  Future<Response> put(String path, {dynamic data}) {
    return _dio.put(path, data: data);
  }

  Future<Response> patch(String path, {dynamic data}) {
    return _dio.patch(path, data: data);
  }

  Future<Response> delete(String path) {
    return _dio.delete(path);
  }
}

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());
