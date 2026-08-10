import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme.dart';
import '../../stations/station_model.dart';

class StationMarker extends ConsumerWidget {
  final Station station;

  const StationMarker({super.key, required this.station});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final color = station.connectors.isNotEmpty
        ? AppTheme.getConnectorColor(station.connectors.first.tipoConector)
        : Colors.grey;

    return Stack(
      alignment: Alignment.center,
      children: [
        Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
            border: Border.all(color: Colors.white, width: 2),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.3),
                blurRadius: 4,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: const Icon(
            Icons.ev_station,
            color: Colors.white,
            size: 20,
          ),
        ),
        if (station.status != 'ativa')
          Positioned(
            right: 0,
            top: 0,
            child: Container(
              width: 12,
              height: 12,
              decoration: BoxDecoration(
                color: station.status == 'manutencao'
                    ? Colors.orange
                    : Colors.red,
                shape: BoxShape.circle,
                border: Border.all(color: Colors.white, width: 1),
              ),
            ),
          ),
      ],
    );
  }
}
