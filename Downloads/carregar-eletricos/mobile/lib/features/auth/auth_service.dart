import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../../core/constants.dart';
import '../../core/api_client.dart';

class UserModel {
  final String id;
  final String nome;
  final String email;
  final String tipo;
  final DateTime createdAt;

  UserModel({
    required this.id,
    required this.nome,
    required this.email,
    required this.tipo,
    required this.createdAt,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'],
      nome: json['nome'] ?? '',
      email: json['email'] ?? '',
      tipo: json['tipo'] ?? 'comum',
      createdAt: DateTime.parse(json['criadoEm']),
    );
  }

  bool get isAdmin => tipo == 'admin';
  bool get isOperador => tipo == 'operador' || tipo == 'admin';
}

class AuthState {
  final UserModel? user;
  final bool isLoading;
  final String? error;

  AuthState({
    this.user,
    this.isLoading = false,
    this.error,
  });

  bool get isAuthenticated => user != null;

  AuthState copyWith({
    UserModel? user,
    bool? isLoading,
    String? error,
    bool clearError = false,
  }) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: clearError ? null : (error ?? this.error),
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final ApiClient _api;
  final FlutterSecureStorage _storage;

  AuthNotifier(this._api, this._storage) : super(AuthState()) {
    _loadUser();
  }

  Future<void> _loadUser() async {
    try {
      final userData = await _storage.read(key: AppConstants.userKey);
      final token = await _storage.read(key: AppConstants.tokenKey);
      
      if (userData != null && token != null) {
        final user = UserModel.fromJson(jsonDecode(userData));
        state = state.copyWith(user: user);
      }
    } catch (e) {
      await _storage.deleteAll();
    }
  }

  Future<void> register({
    required String nome,
    required String email,
    required String senha,
  }) async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final response = await _api.post(
        '/auth/register',
        data: {
          'nome': nome,
          'email': email,
          'senha': senha,
        },
      );
      
      await _handleAuthResponse(response.data);
    } on Exception catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  Future<void> login({
    required String email,
    required String senha,
  }) async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final response = await _api.post(
        '/auth/login',
        data: {
          'email': email,
          'senha': senha,
        },
      );
      
      await _handleAuthResponse(response.data);
    } on Exception catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  Future<void> _handleAuthResponse(Map<String, dynamic> data) async {
    final token = data['token'];
    final refreshToken = data['refreshToken'];
    final user = UserModel.fromJson(data['user']);

    await _storage.write(key: AppConstants.tokenKey, value: token);
    await _storage.write(key: AppConstants.refreshTokenKey, value: refreshToken);
    await _storage.write(
      key: AppConstants.userKey,
      value: jsonEncode(data['user']),
    );

    state = state.copyWith(user: user, isLoading: false);
  }

  Future<void> refreshAccessToken() async {
    try {
      final refreshToken = await _storage.read(key: AppConstants.refreshTokenKey);
      if (refreshToken == null) throw Exception('Refresh token nao encontrado');

      final response = await _api.post(
        '/auth/refresh',
        data: {'refreshToken': refreshToken},
      );

      final newToken = response.data['token'];
      await _storage.write(key: AppConstants.tokenKey, value: newToken);
    } catch (e) {
      await logout();
      rethrow;
    }
  }

  Future<void> logout() async {
    await _storage.deleteAll();
    state = AuthState();
  }

  Future<void> deleteAccount() async {
    state = state.copyWith(isLoading: true);
    try {
      await _api.delete('/auth/me');
      await logout();
    } catch (e) {
      state = state.copyWith(isLoading: false);
      rethrow;
    }
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  final api = ref.read(apiClientProvider);
  return AuthNotifier(api, const FlutterSecureStorage());
});

final currentUserProvider = Provider<UserModel?>((ref) {
  return ref.watch(authProvider).user;
});

final isAuthenticatedProvider = Provider<bool>((ref) {
  return ref.watch(authProvider).isAuthenticated;
});
