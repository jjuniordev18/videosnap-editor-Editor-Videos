import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme.dart';
import '../map_controller.dart';

class FilterBottomSheet extends ConsumerStatefulWidget {
  const FilterBottomSheet({super.key});

  @override
  ConsumerState<FilterBottomSheet> createState() => _FilterBottomSheetState();
}

class _FilterBottomSheetState extends ConsumerState<FilterBottomSheet> {
  String? _selectedConnector;
  double? _selectedMinPower;
  bool? _selectedFreeOnly;

  final _connectorOptions = [
    'CCS2',
    'CHADEMO',
    'TIPO2',
    'TESLA',
    'TIPO1',
    'OUTRO',
  ];

  final _powerOptions = [
    {'label': 'Qualquer', 'value': null},
    {'label': '>= 22 kW (AC)', 'value': 22.0},
    {'label': '>= 50 kW (DC)', 'value': 50.0},
    {'label': '>= 100 kW (DC)', 'value': 100.0},
    {'label': '>= 150 kW (DC)', 'value': 150.0},
  ];

  @override
  void initState() {
    super.initState();
    final mapState = ref.read(mapStateProvider);
    _selectedConnector = mapState.connectorFilter;
    _selectedMinPower = mapState.minPowerFilter;
    _selectedFreeOnly = mapState.freeOnlyFilter;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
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
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Filtros',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              TextButton(
                onPressed: () {
                  setState(() {
                    _selectedConnector = null;
                    _selectedMinPower = null;
                    _selectedFreeOnly = null;
                  });
                },
                child: const Text('Limpar'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          const Text(
            'Tipo de Conector',
            style: TextStyle(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: _connectorOptions.map((connector) {
              final isSelected = _selectedConnector == connector;
              final color = AppTheme.getConnectorColor(connector);
              return FilterChip(
                label: Text(connector),
                selected: isSelected,
                onSelected: (selected) {
                  setState(() {
                    _selectedConnector = selected ? connector : null;
                  });
                },
                selectedColor: color.withValues(alpha: 0.2),
                checkmarkColor: color,
                labelStyle: TextStyle(
                  color: isSelected ? color : Colors.grey.shade700,
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),
          const Text(
            'Potencia Minima',
            style: TextStyle(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: _powerOptions.map((option) {
              final isSelected = _selectedMinPower == option['value'];
              return FilterChip(
                label: Text(option['label'] as String),
                selected: isSelected,
                onSelected: (selected) {
                  setState(() {
                    _selectedMinPower = selected
                        ? option['value'] as double?
                        : null;
                  });
                },
              );
            }).toList(),
          ),
          const SizedBox(height: 16),
          SwitchListTile(
            title: const Text('Apenas gratuitos'),
            value: _selectedFreeOnly ?? false,
            onChanged: (value) {
              setState(() {
                _selectedFreeOnly = value ? true : null;
              });
            },
            activeThumbColor: AppTheme.primaryColor,
          ),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () {
                ref.read(mapStateProvider.notifier)
                  ..setConnectorFilter(_selectedConnector)
                  ..setMinPowerFilter(_selectedMinPower)
                  ..setFreeOnlyFilter(_selectedFreeOnly);
                Navigator.pop(context);
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.primaryColor,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 12),
              ),
              child: const Text('Aplicar Filtros'),
            ),
          ),
        ],
      ),
    );
  }
}
