class ApiConstants {
  ApiConstants._();

  // Configuravel via --dart-define=API_BASE_URL=...
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3000',
  );

  static const String apiVersion = '/api/v1';

  // Endpoints
  static const String authRegister = '$apiVersion/auth/register';
  static const String authLogin = '$apiVersion/auth/login';
  static const String authRefresh = '$apiVersion/auth/refresh';
  static const String authMe = '$apiVersion/auth/me';

  static const String stations = '$apiVersion/stations';
  static const String stationsBbox = '$apiVersion/stations/bbox';
  static const String stationsNearby = '$apiVersion/stations/nearby';

  static String stationById(String id) => '$apiVersion/stations/$id';
  static String stationReviews(String id) => '$apiVersion/stations/$id/reviews';
  static String stationReports(String id) => '$apiVersion/stations/$id/reports';

  static const String reports = '$apiVersion/reports';
}

class AppConstants {
  AppConstants._();

  static const String appName = 'ChargeMap Brasil';
  static const String hiveBoxName = 'chargemap_box';
  static const String tokenKey = 'jwt_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';

  // Mapa - Parauapebas PA como padrao
  static const double defaultLat = -6.0671;
  static const double defaultLng = -49.4047;
  static const double defaultZoom = 13.0;
  static const double clusterZoomThreshold = 12.0;
  static const double searchRadiusMeters = 50000;
}
