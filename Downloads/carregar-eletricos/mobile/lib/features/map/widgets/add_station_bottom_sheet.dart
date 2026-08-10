import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import '../../stations/station_service.dart';
import '../../auth/auth_service.dart';
import '../map_controller.dart';

class AddStationBottomSheet extends ConsumerStatefulWidget {
  final LatLng position;

  const AddStationBottomSheet({super.key, required this.position});

  @override
  ConsumerState<AddStationBottomSheet> createState() => _AddStationBottomSheetState();
}

class _AddStationBottomSheetState extends ConsumerState<AddStationBottomSheet> {
  final _formKey = GlobalKey<FormState>();
  final _nomeController = TextEditingController();
  final _enderecoController = TextEditingController();
  final _cidadeController = TextEditingController();
  final _estadoController = TextEditingController();
  final _cepController = TextEditingController();

  String _tipoLocal = 'comercial';
  String _acesso = 'publico';
  String _horarioFunc = '24h';
  String _connectorType = 'CCS2';
  double _powerKw = 60;
  int _quantity = 1;
  bool _pago = false;
  bool _isSaving = false;

  @override
  void dispose() {
    _nomeController.dispose();
    _enderecoController.dispose();
    _cidadeController.dispose();
    _estadoController.dispose();
    _cepController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);

    try {
      final isAuth = ref.read(isAuthenticatedProvider);
      if (!isAuth) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Faca login para cadastrar uma estacao')),
          );
        }
        return;
      }

      final stationService = ref.read(stationServiceProvider);
      await stationService.createStation(
        nome: _nomeController.text.trim(),
        endereco: _enderecoController.text.trim(),
        cidade: _cidadeController.text.trim(),
        estado: _estadoController.text.trim().toUpperCase(),
        cep: _cepController.text.trim(),
        latitude: widget.position.latitude,
        longitude: widget.position.longitude,
        tipoLocal: _tipoLocal,
        acesso: _acesso,
        horarioFunc: _horarioFunc,
        connectors: [
          {
            'tipoConector': _connectorType,
            'potenciaKw': _powerKw,
            'quantidade': _quantity,
            'pago': _pago,
          },
        ],
      );

      if (!mounted) return;

      ref.read(mapStateProvider.notifier).setPendingMarker(null);

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Estacao cadastrada com sucesso!'),
          backgroundColor: Colors.green,
        ),
      );

      Navigator.of(context).pop();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erro ao cadastrar: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return DraggableScrollableSheet(
      initialChildSize: 0.85,
      minChildSize: 0.5,
      maxChildSize: 0.95,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
          ),
          child: Form(
            key: _formKey,
            child: ListView(
              controller: scrollController,
              padding: const EdgeInsets.all(16),
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: 16),
                    decoration: BoxDecoration(
                      color: Colors.grey.shade300,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                Row(
                  children: [
                    const Icon(Icons.add_location, color: Colors.green, size: 28),
                    const SizedBox(width: 8),
                    const Expanded(
                      child: Text(
                        'Cadastrar Nova Estacao',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                    ),
                    IconButton(
                      onPressed: () {
                        ref.read(mapStateProvider.notifier).setPendingMarker(null);
                        Navigator.pop(context);
                      },
                      icon: const Icon(Icons.close),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  'Lat: ${widget.position.latitude.toStringAsFixed(4)}, Lng: ${widget.position.longitude.toStringAsFixed(4)}',
                  style: TextStyle(fontSize: 12, color: Colors.grey.shade600),
                ),
                const Divider(height: 24),
                TextFormField(
                  controller: _nomeController,
                  decoration: const InputDecoration(
                    labelText: 'Nome da Estacao *',
                    border: OutlineInputBorder(),
                    prefixIcon: Icon(Icons.business),
                  ),
                  validator: (v) => (v == null || v.length < 2) ? 'Minimo 2 caracteres' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _enderecoController,
                  decoration: const InputDecoration(
                    labelText: 'Endereco *',
                    border: OutlineInputBorder(),
                    prefixIcon: Icon(Icons.streetview),
                  ),
                  validator: (v) => v?.isEmpty == true ? 'Obrigatorio' : null,
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _cidadeController,
                        decoration: const InputDecoration(
                          labelText: 'Cidade *',
                          border: OutlineInputBorder(),
                        ),
                        validator: (v) => v?.isEmpty == true ? 'Obrigatorio' : null,
                      ),
                    ),
                    const SizedBox(width: 8),
                    SizedBox(
                      width: 60,
                      child: TextFormField(
                        controller: _estadoController,
                        decoration: const InputDecoration(
                          labelText: 'UF *',
                          border: OutlineInputBorder(),
                        ),
                        maxLength: 2,
                        validator: (v) => v?.length != 2 ? '2 letras' : null,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _cepController,
                  decoration: const InputDecoration(
                    labelText: 'CEP',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  initialValue: _tipoLocal,
                  decoration: const InputDecoration(
                    labelText: 'Tipo de Local',
                    border: OutlineInputBorder(),
                    prefixIcon: Icon(Icons.category),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'comercial', child: Text('Comercial')),
                    DropdownMenuItem(value: 'shopping', child: Text('Shopping')),
                    DropdownMenuItem(value: 'residencial', child: Text('Residencial')),
                    DropdownMenuItem(value: 'estacionamento', child: Text('Estacionamento')),
                    DropdownMenuItem(value: 'posto', child: Text('Posto')),
                    DropdownMenuItem(value: 'governo', child: Text('Governo')),
                  ],
                  onChanged: (v) => setState(() => _tipoLocal = v ?? 'comercial'),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _acesso,
                        decoration: const InputDecoration(
                          labelText: 'Acesso',
                          border: OutlineInputBorder(),
                        ),
                        items: const [
                          DropdownMenuItem(value: 'publico', child: Text('Publico')),
                          DropdownMenuItem(value: 'restrito', child: Text('Restrito')),
                          DropdownMenuItem(value: 'membresia', child: Text('Membresia')),
                        ],
                        onChanged: (v) => setState(() => _acesso = v ?? 'publico'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _horarioFunc,
                        decoration: const InputDecoration(
                          labelText: 'Horario',
                          border: OutlineInputBorder(),
                        ),
                        items: const [
                          DropdownMenuItem(value: '24h', child: Text('24h')),
                          DropdownMenuItem(value: '06h-22h', child: Text('06h-22h')),
                          DropdownMenuItem(value: '08h-18h', child: Text('08h-18h')),
                          DropdownMenuItem(value: '07h-19h', child: Text('07h-19h')),
                        ],
                        onChanged: (v) => setState(() => _horarioFunc = v ?? '24h'),
                      ),
                    ),
                  ],
                ),
                const Divider(height: 24),
                Row(
                  children: [
                    const Icon(Icons.electric_bolt, color: Colors.blue),
                    const SizedBox(width: 8),
                    const Text('Conector', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  initialValue: _connectorType,
                  decoration: const InputDecoration(
                    labelText: 'Tipo de Conector',
                    border: OutlineInputBorder(),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'CCS2', child: Text('CCS2 (Combo)')),
                    DropdownMenuItem(value: 'CHAdeMO', child: Text('CHAdeMO')),
                    DropdownMenuItem(value: 'TIPO2', child: Text('Type 2 (Mennekes)')),
                    DropdownMenuItem(value: 'TIPO1', child: Text('Type 1 (J1772)')),
                    DropdownMenuItem(value: 'TESLA', child: Text('Tesla')),
                    DropdownMenuItem(value: 'AC_NORMAL', child: Text('AC Normal (Schuko)')),
                    DropdownMenuItem(value: 'GBT', child: Text('GB/T')),
                    DropdownMenuItem(value: 'OUTRO', child: Text('Outro')),
                  ],
                  onChanged: (v) => setState(() => _connectorType = v ?? 'CCS2'),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: Slider(
                        value: _powerKw,
                        min: 7,
                        max: 350,
                        divisions: 66,
                        label: '${_powerKw.round()} kW',
                        onChanged: (v) => setState(() => _powerKw = v),
                      ),
                    ),
                    SizedBox(
                      width: 70,
                      child: Text(
                        '${_powerKw.round()} kW',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ],
                ),
                Row(
                  children: [
                    const Text('Quantidade:'),
                    const SizedBox(width: 8),
                    IconButton(
                      onPressed: _quantity > 1 ? () => setState(() => _quantity--) : null,
                      icon: const Icon(Icons.remove_circle_outline),
                    ),
                    Text('$_quantity', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    IconButton(
                      onPressed: _quantity < 20 ? () => setState(() => _quantity++) : null,
                      icon: const Icon(Icons.add_circle_outline),
                    ),
                    const Spacer(),
                    const Text('Pago:'),
                    Switch(
                      value: _pago,
                      onChanged: (v) => setState(() => _pago = v),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                SizedBox(
                  height: 48,
                  child: ElevatedButton.icon(
                    onPressed: _isSaving ? null : _save,
                    icon: _isSaving
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : const Icon(Icons.save),
                    label: Text(_isSaving ? 'Salvando...' : 'Cadastrar Estacao'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green,
                      foregroundColor: Colors.white,
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
