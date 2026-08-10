import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../stations/station_model.dart';

enum ReportType {
  dadosDesatualizados('Dados desatualizados'),
  estacaoFechada('Estacao fechada'),
  equipamentoDanificado('Equipamento danificado'),
  faltaEnergia('Falta de energia'),
  localizacaoErrada('Localizacao errada'),
  outro('Outro');

  final String label;
  const ReportType(this.label);
}

class ReportService {
  final ApiClient _api;

  ReportService(this._api);

  Future<void> createReport({
    required String stationId,
    required ReportType tipo,
    String? descricao,
  }) async {
    try {
      await _api.post(
        '/stations/$stationId/reports',
        data: {
          'tipo': tipo.name,
          if (descricao != null && descricao.isNotEmpty)
            'descricao': descricao,
        },
      );
    } on DioException catch (e) {
      throw Exception(e.message ?? 'Erro ao enviar report');
    }
  }
}

final reportServiceProvider = Provider<ReportService>((ref) {
  return ReportService(ref.read(apiClientProvider));
});
