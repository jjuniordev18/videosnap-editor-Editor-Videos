import 'dart:convert';
import 'package:dio/dio.dart';

class SearchResult {
  final String displayName;
  final double lat;
  final double lon;
  final String? city;
  final String? state;
  final String? country;

  SearchResult({
    required this.displayName,
    required this.lat,
    required this.lon,
    this.city,
    this.state,
    this.country,
  });

  factory SearchResult.fromJson(Map<String, dynamic> json) {
    final address = json['address'] as Map<String, dynamic>?;
    return SearchResult(
      displayName: json['display_name'] ?? '',
      lat: double.parse(json['lat'].toString()),
      lon: double.parse(json['lon'].toString()),
      city: address?['city'] ?? address?['town'] ?? address?['village'],
      state: address?['state'],
      country: address?['country'],
    );
  }
}

class SearchService {
  final Dio _dio = Dio();

  Future<List<SearchResult>> search(String query) async {
    if (query.trim().length < 3) return [];

    try {
      final response = await _dio.get(
        'https://nominatim.openstreetmap.org/search',
        queryParameters: {
          'q': query,
          'format': 'json',
          'limit': 5,
          'countrycodes': 'br',
          'addressdetails': 1,
        },
        options: Options(
          headers: {'User-Agent': 'ChargeMapBrasil/1.0'},
        ),
      );

      final data = response.data as List;
      return data.map((json) => SearchResult.fromJson(json)).toList();
    } on DioException {
      return [];
    }
  }
}
