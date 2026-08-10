import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/theme.dart';
import '../../core/cache_service.dart';
import '../auth/auth_service.dart';
import '../stations/station_model.dart';
import '../reviews/review_screen.dart';
import '../reports/report_screen.dart';

class StationDetailScreen extends ConsumerStatefulWidget {
  final Station station;

  const StationDetailScreen({super.key, required this.station});

  @override
  ConsumerState<StationDetailScreen> createState() =>
      _StationDetailScreenState();
}

class _StationDetailScreenState extends ConsumerState<StationDetailScreen> {
  late Station _station;
  final _cache = CacheService();
  bool _isFavorite = false;

  @override
  void initState() {
    super.initState();
    _station = widget.station;
    _initFavorite();
  }

  Future<void> _initFavorite() async {
    await _cache.init();
    setState(() => _isFavorite = _cache.isFavorite(_station.id));
  }

  void _toggleFavorite() async {
    await _cache.toggleFavorite(_station.id);
    setState(() => _isFavorite = !_isFavorite);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            _isFavorite ? 'Adicionado aos favoritos' : 'Removido dos favoritos',
          ),
          duration: const Duration(seconds: 1),
        ),
      );
    }
  }

  Future<void> _openRoute() async {
    final url = Uri.parse(
      'https://www.google.com/maps/dir/?api=1'
      '&destination=${_station.latitude},${_station.longitude}',
    );
    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    }
  }

  void _shareStation() {
    final text = '${_station.nome}\n'
        '${_station.endereco}\n'
        '${_station.cidade}, ${_station.estado}\n'
        '\n'
        'Conectores: ${_station.tiposConectores}\n'
        'Potencia max: ${_station.potenciaMaxima}\n'
        '\n'
        'https://maps.google.com/?q=${_station.latitude},${_station.longitude}';

    Clipboard.setData(ClipboardData(text: text));
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Link copiado para a area de transferencia'),
          duration: Duration(seconds: 2),
        ),
      );
    }
  }

  void _navigateToReview() {
    final user = ref.read(currentUserProvider);
    if (user == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Faca login para avaliar esta estacao'),
          backgroundColor: AppTheme.primaryColor,
        ),
      );
      return;
    }
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ReviewScreen(station: _station),
      ),
    );
  }

  void _navigateToReport() {
    final user = ref.read(currentUserProvider);
    if (user == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Faca login para reportar problemas'),
          backgroundColor: AppTheme.primaryColor,
        ),
      );
      return;
    }
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ReportScreen(station: _station),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_station.nome),
        actions: [
          IconButton(
            icon: Icon(
              _isFavorite ? Icons.favorite : Icons.favorite_border,
              color: _isFavorite ? Colors.red : Colors.white,
            ),
            onPressed: _toggleFavorite,
          ),
          IconButton(
            icon: const Icon(Icons.share),
            onPressed: _shareStation,
          ),
        ],
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildMap(),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildHeader(),
                  const SizedBox(height: 16),
                  _buildConnectors(),
                  const SizedBox(height: 16),
                  _buildInfo(),
                  const SizedBox(height: 16),
                  _buildActions(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMap() {
    return SizedBox(
      height: 200,
      child: FlutterMap(
        options: MapOptions(
          initialCenter: LatLng(_station.latitude, _station.longitude),
          initialZoom: 15,
          interactionOptions: const InteractionOptions(
            flags: InteractiveFlag.all,
          ),
        ),
        children: [
          TileLayer(
            urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            userAgentPackageName: 'com.chargemap.app',
          ),
          MarkerLayer(
            markers: [
              Marker(
                point: LatLng(_station.latitude, _station.longitude),
                width: 40,
                height: 40,
                child: Icon(
                  Icons.ev_station,
                  color: AppTheme.primaryColor,
                  size: 40,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _station.nome,
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _station.endereco,
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey.shade600,
                    ),
                  ),
                  if (_station.cidade.isNotEmpty)
                    Text(
                      '${_station.cidade}, ${_station.estado}',
                      style: TextStyle(
                        fontSize: 14,
                        color: Colors.grey.shade600,
                      ),
                    ),
                ],
              ),
            ),
            if (_station.mediaNota != null)
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: AppTheme.primaryColor,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.star, color: Colors.white, size: 18),
                    const SizedBox(width: 4),
                    Text(
                      _station.mediaNota!.toStringAsFixed(1),
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
        if (_station.totalAvaliacoes != null && _station.totalAvaliacoes! > 0)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(
              '${_station.totalAvaliacoes} avaliacoes',
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey.shade600,
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildConnectors() {
    if (_station.connectors.isEmpty) {
      return const SizedBox.shrink();
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Conectores',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: _station.connectors.map((connector) {
            return Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: AppTheme.getConnectorColor(connector.tipoConector)
                    .withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: AppTheme.getConnectorColor(connector.tipoConector)
                      .withValues(alpha: 0.3),
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.power,
                    color: AppTheme.getConnectorColor(connector.tipoConector),
                    size: 20,
                  ),
                  const SizedBox(width: 8),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        connector.tipoConector,
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${connector.potenciaKw.round()} kW | ${connector.quantidade}x',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildInfo() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Informacoes',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        _buildInfoRow(Icons.access_time, 'Horario', _station.horarioFunc),
        _buildInfoRow(
          Icons.lock_open,
          'Acesso',
          _station.acesso == 'publico' ? 'Publico' : 'Restrito',
        ),
        _buildInfoRow(Icons.category, 'Tipo', _station.tipoLocal),
        if (_station.operador != null)
          _buildInfoRow(Icons.business, 'Operador', _station.operador!.nome),
        _buildInfoRow(Icons.location_on, 'CEP', _station.cep),
        if (_station.connectors.any((c) => !c.pago))
          _buildInfoRow(Icons.attach_money, 'Preco', 'Gratuito',
              valueColor: Colors.green),
      ],
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value,
      {Color? valueColor}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Colors.grey.shade600),
          const SizedBox(width: 12),
          Expanded(
            child: Text(label, style: TextStyle(color: Colors.grey.shade600)),
          ),
          Text(
            value,
            style: TextStyle(fontWeight: FontWeight.w500, color: valueColor),
          ),
        ],
      ),
    );
  }

  Widget _buildActions() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          height: 48,
          child: ElevatedButton.icon(
            onPressed: _openRoute,
            icon: const Icon(Icons.directions),
            label: const Text('Tocar Rota'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
            ),
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                onPressed: _navigateToReview,
                icon: const Icon(Icons.rate_review),
                label: const Text('Avaliar'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: OutlinedButton.icon(
                onPressed: _navigateToReport,
                icon: const Icon(Icons.flag),
                label: const Text('Reportar'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppTheme.errorColor,
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }
}
