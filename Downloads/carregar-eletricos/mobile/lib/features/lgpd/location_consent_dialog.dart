import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'consent_dialog.dart';
import '../../core/lgpd_service.dart';

class LocationConsentDialog extends ConsumerWidget {
  const LocationConsentDialog({super.key});

  static Future<bool> showIfNeeded(
    BuildContext context,
    WidgetRef ref,
  ) async {
    final lgpdService = ref.read(lgpdServiceProvider);
    final hasConsented = await lgpdService.hasLocationConsent();

    if (hasConsented) return true;

    final result = await showDialog<bool>(
      context: context,
      builder: (_) => const LocationConsentDialog(),
    );

    return result ?? false;
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return AlertDialog(
      title: const Text('Acesso a Localizacao'),
      content: const Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.location_on_outlined, size: 48, color: Colors.blue),
          SizedBox(height: 16),
          Text(
            'O ChargeMap precisa da sua localizacao para mostrar estacoes '
            'de carregamento proximas a voce.',
            style: TextStyle(fontSize: 14),
          ),
          SizedBox(height: 12),
          Text(
            'Sua localizacao e usada apenas dentro do aplicativo e NUNCA '
            'e compartilhada com terceiros.',
            style: TextStyle(fontSize: 12, color: Colors.grey),
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(false),
          child: const Text('Agora nao'),
        ),
        ElevatedButton(
          onPressed: () async {
            final lgpdService = ref.read(lgpdServiceProvider);
            await lgpdService.saveLocationConsent(true);
            if (context.mounted) {
              Navigator.of(context).pop(true);
            }
          },
          child: const Text('Permitir'),
        ),
      ],
    );
  }
}
