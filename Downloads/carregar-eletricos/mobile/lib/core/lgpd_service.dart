import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class LgpdService {
  final FlutterSecureStorage _storage;
  static const _consentKey = 'lgpd_consent';
  static const _locationConsentKey = 'lgpd_location_consent';

  LgpdService([FlutterSecureStorage? storage])
      : _storage = storage ?? const FlutterSecureStorage();

  Future<bool> hasConsented() async {
    final value = await _storage.read(key: _consentKey);
    return value == 'true';
  }

  Future<void> saveConsent(bool consented) async {
    await _storage.write(key: _consentKey, value: consented.toString());
  }

  Future<bool> hasLocationConsent() async {
    final value = await _storage.read(key: _locationConsentKey);
    return value == 'true';
  }

  Future<void> saveLocationConsent(bool consented) async {
    await _storage.write(
      key: _locationConsentKey,
      value: consented.toString(),
    );
  }
}
