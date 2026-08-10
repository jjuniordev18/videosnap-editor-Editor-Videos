import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/lgpd_service.dart';
import 'privacy_policy_screen.dart';
import 'terms_of_use_screen.dart';

final lgpdServiceProvider = Provider<LgpdService>((ref) => LgpdService());

class ConsentDialog extends ConsumerStatefulWidget {
  const ConsentDialog({super.key});

  static Future<bool> showIfNeeded(BuildContext context, WidgetRef ref) async {
    final lgpdService = ref.read(lgpdServiceProvider);
    final hasConsented = await lgpdService.hasConsented();

    if (hasConsented) return true;

    final result = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (_) => const ConsentDialog(),
    );

    return result ?? false;
  }

  @override
  ConsumerState<ConsentDialog> createState() => _ConsentDialogState();
}

class _ConsentDialogState extends ConsumerState<ConsentDialog> {
  bool _acceptPrivacy = false;
  bool _acceptTerms = false;

  bool get _canAccept => _acceptPrivacy && _acceptTerms;

  Future<void> _onAccept() async {
    if (!_canAccept) return;

    final lgpdService = ref.read(lgpdServiceProvider);
    await lgpdService.saveConsent(true);

    if (mounted) {
      Navigator.of(context).pop(true);
    }
  }

  void _onDecline() {
    Navigator.of(context).pop(false);
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Bem-vindo ao ChargeMap'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Para usar o ChargeMap Brasil, voce precisa aceitar nossa Politica '
              'de Privacidade e Termos de Uso.',
              style: TextStyle(fontSize: 14),
            ),
            const SizedBox(height: 16),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              controlAffinity: ListTileControlAffinity.leading,
              value: _acceptPrivacy,
              onChanged: (v) => setState(() => _acceptPrivacy = v ?? false),
              title: GestureDetector(
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => const PrivacyPolicyScreen(),
                    ),
                  );
                },
                child: const Text(
                  'Li e aceito a Politica de Privacidade',
                  style: TextStyle(
                    decoration: TextDecoration.underline,
                    color: Colors.blue,
                  ),
                ),
              ),
            ),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              controlAffinity: ListTileControlAffinity.leading,
              value: _acceptTerms,
              onChanged: (v) => setState(() => _acceptTerms = v ?? false),
              title: GestureDetector(
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => const TermsOfUseScreen(),
                    ),
                  );
                },
                child: const Text(
                  'Li e aceito os Termos de Uso',
                  style: TextStyle(
                    decoration: TextDecoration.underline,
                    color: Colors.blue,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Voce pode revogar esses consentimentos e excluir sua conta '
              'a qualquer momento pela tela de Perfil.',
              style: TextStyle(
                fontSize: 12,
                color: Colors.grey,
              ),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: _onDecline,
          child: const Text('Recusar'),
        ),
        ElevatedButton(
          onPressed: _canAccept ? _onAccept : null,
          child: const Text('Aceitar e Continuar'),
        ),
      ],
    );
  }
}
