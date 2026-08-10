import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme.dart';
import '../../../core/cache_service.dart';
import '../../stations/station_model.dart';
import '../../stations/station_detail_screen.dart';

class StationBottomSheet extends ConsumerStatefulWidget {
  final Station station;

  const StationBottomSheet({super.key, required this.station});

  @override
  ConsumerState<StationBottomSheet> createState() => _StationBottomSheetState();
}

class _StationBottomSheetState extends ConsumerState<StationBottomSheet> {
  final _cache = CacheService();
  bool _isFavorite = false;

  @override
  void initState() {
    super.initState();
    _initFavorite();
  }

  Future<void> _initFavorite() async {
    await _cache.init();
    setState(() => _isFavorite = _cache.isFavorite(widget.station.id));
  }

  void _toggleFavorite() async {
    await _cache.toggleFavorite(widget.station.id);
    if (mounted) setState(() => _isFavorite = !_isFavorite);
  }

  void _shareStation() {
    final s = widget.station;
    final text = '${s.nome}\n'
        '${s.endereco}\n'
        '${s.cidade}, ${s.estado}\n'
        '\n'
        'Conectores: ${s.tiposConectores}\n'
        'Potencia max: ${s.potenciaMaxima}\n'
        '\n'
        'https://maps.google.com/?q=${s.latitude},${s.longitude}';

    Clipboard.setData(ClipboardData(text: text));
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Link copiado'),
          duration: Duration(seconds: 1),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final station = widget.station;

    return DraggableScrollableSheet(
      initialChildSize: 0.4,
      minChildSize: 0.2,
      maxChildSize: 0.7,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
          ),
          child: ListView(
            controller: scrollController,
            padding: const EdgeInsets.all(16),
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          station.nome,
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          station.endereco,
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey.shade600,
                          ),
                        ),
                        if (station.cidade.isNotEmpty)
                          Text(
                            '${station.cidade}, ${station.estado}',
                            style: TextStyle(
                              fontSize: 14,
                              color: Colors.grey.shade600,
                            ),
                          ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: Icon(
                      _isFavorite ? Icons.favorite : Icons.favorite_border,
                      color: _isFavorite ? Colors.red : Colors.grey,
                    ),
                    onPressed: _toggleFavorite,
                  ),
                  IconButton(
                    icon: const Icon(Icons.share, size: 20),
                    onPressed: _shareStation,
                  ),
                  if (station.mediaNota != null)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: AppTheme.primaryColor,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.star, color: Colors.white, size: 16),
                          const SizedBox(width: 4),
                          Text(
                            station.mediaNota!.toStringAsFixed(1),
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: station.connectors.map((connector) {
                  return Chip(
                    avatar: Icon(
                      Icons.power,
                      color: AppTheme.getConnectorColor(connector.tipoConector),
                    ),
                    label: Text('${connector.tipoConector} ${connector.potenciaKw.round()} kW'),
                    backgroundColor: AppTheme.getConnectorColor(connector.tipoConector)
                        .withValues(alpha: 0.1),
                  );
                }).toList(),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  _buildInfoChip(
                    icon: Icons.access_time,
                    label: station.horarioFunc,
                  ),
                  const SizedBox(width: 8),
                  _buildInfoChip(
                    icon: Icons.lock_open,
                    label: station.acesso == 'publico' ? 'Publico' : 'Restrito',
                  ),
                  const SizedBox(width: 8),
                  if (station.connectors.any((c) => !c.pago))
                    _buildInfoChip(
                      icon: Icons.attach_money,
                      label: 'Gratuito',
                      color: Colors.green,
                    ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed: _openRoute,
                      icon: const Icon(Icons.directions),
                      label: const Text('Tocar Rota'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.primaryColor,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 12),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {
                        Navigator.of(context).pop();
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => StationDetailScreen(station: station),
                          ),
                        );
                      },
                      icon: const Icon(Icons.info_outline),
                      label: const Text('Detalhes'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildInfoChip({
    required IconData icon,
    required String label,
    Color? color,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: (color ?? Colors.grey).withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 16, color: color ?? Colors.grey),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: color ?? Colors.grey.shade700,
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _openRoute() async {
    final url = Uri.parse(
      'https://www.google.com/maps/dir/?api=1'
      '&destination=${widget.station.latitude},${widget.station.longitude}',
    );
    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    }
  }
}
