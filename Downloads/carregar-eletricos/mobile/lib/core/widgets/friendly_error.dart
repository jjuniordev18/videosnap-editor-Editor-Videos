import 'package:flutter/material.dart';
import '../../core/theme.dart';

class FriendlyErrorWidget extends StatelessWidget {
  final String? message;
  final VoidCallback? onRetry;
  final IconData icon;

  const FriendlyErrorWidget({
    super.key,
    this.message,
    this.onRetry,
    this.icon = Icons.wifi_off_rounded,
  });

  static String translateError(Object error) {
    final msg = error.toString().replaceAll('Exception: ', '');

    if (msg.contains('conexao') || msg.contains('internet') || msg.contains('timeout')) {
      return 'Sem conexao com a internet.\nVerifique sua rede e tente novamente.';
    }
    if (msg.contains('sessao expirada') || msg.contains('401')) {
      return 'Sua sessao expirou.\nFacaa login novamente.';
    }
    if (msg.contains('acesso negado') || msg.contains('403')) {
      return 'Acesso negado.\nVoce nao tem permissao para esta acao.';
    }
    if (msg.contains('nao encontrado') || msg.contains('404')) {
      return 'Recurso nao encontrado.';
    }
    if (msg.contains('servidor') || msg.contains('500')) {
      return 'Erro no servidor.\nTente novamente em alguns instantes.';
    }
    if (msg.contains('dados invalidos') || msg.contains('422')) {
      return 'Dados invalidos.\nVerifique as informacoes fornecidas.';
    }

    return 'Nao foi possivel carregar.\nVerifique sua conexao e tente novamente.';
  }

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 64, color: Colors.grey.shade400),
            const SizedBox(height: 16),
            Text(
              message ?? 'Nao foi possivel carregar',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey.shade700,
                height: 1.5,
              ),
            ),
            if (onRetry != null) ...[
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh),
                label: const Text('Tentar novamente'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryColor,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class ErrorSnackBar {
  static void show(BuildContext context, Object error) {
    final message = FriendlyErrorWidget.translateError(error);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: AppTheme.errorColor,
        duration: const Duration(seconds: 4),
        action: SnackBarAction(
          label: 'Fechar',
          textColor: Colors.white,
          onPressed: () {},
        ),
      ),
    );
  }
}
