import 'package:flutter/material.dart';

class TermsOfUseScreen extends StatelessWidget {
  const TermsOfUseScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Termos de Uso'),
      ),
      body: const SingleChildScrollView(
        padding: EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Termos de Uso',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            SizedBox(height: 4),
            Text(
              'ChargeMap Brasil',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
            ),
            SizedBox(height: 4),
            Text(
              'Ultima atualizacao: 10 de agosto de 2026',
              style: TextStyle(color: Colors.grey, fontSize: 13),
            ),
            SizedBox(height: 24),
            _Section(
              title: '1. Aceitacao',
              body:
                  'Ao usar o ChargeMap Brasil, voce concorda com estes Termos. '
                  'Se nao concorda, nao utilize o aplicativo.',
            ),
            _Section(
              title: '2. Descricao do Servico',
              body:
                  'O ChargeMap Brasil e um aplicativo gratuito e open source para '
                  'mapeamento e compartilhamento de estacoes de carregamento de '
                  'veiculos eletricos no Brasil.',
            ),
            _Section(
              title: '3. Cadastro',
              body:
                  'Para criar uma conta voce precisa fornecer nome, e-mail e senha. '
                  'Voce e responsavel por:\n\n'
                  '- Fornecer dados veridicos\n'
                  '- Manter a seguranca da sua senha\n'
                  '- Notificar uso nao autorizado da sua conta\n'
                  '- Nao criar contas falsas',
            ),
            _Section(
              title: '4. Condutas Proibidas',
              body:
                  'Nao e permitido:\n\n'
                  '- Usar o app para fins ilegais\n'
                  '- Enviar conteudo ofensivo ou falso\n'
                  '- Tentar acesso nao autorizado a sistemas\n'
                  '- Vulnerar ou sobrecarregar o servico\n'
                  '- Usar bots ou automacoes nao autorizadas',
            ),
            _Section(
              title: '5. Conteudo Gerado pelo Usuario',
              body:
                  'Ao publicar avaliacoes, reports ou fotos:\n\n'
                  '- Voce declara ser o autor do conteudo\n'
                  '- Concede o direito de exibir dentro do app\n'
                  '- Fotos devem ser relevantes para a estacao\n'
                  '- Conteudo ofensivo ou falso podera ser removido',
            ),
            _Section(
              title: '6. Disponibilidade',
              body:
                  'O servico e fornecido "como esta", sem garantia de '
                  'disponibilidade continua. Podemos realizar manutencoes '
                  'sem aviso previo.',
            ),
            _Section(
              title: '7. Limitacao de Responsabilidade',
              body:
                  'O ChargeMap nao se responsabiliza por:\n\n'
                  '- Informacoes incorretas cadastradas por usuarios\n'
                  '- Danos decorrentes do uso do aplicativo\n'
                  '- Interrupcoes temporarias do servico\n'
                  '- Decisoes tomadas com base nas informacoes do app',
            ),
            _Section(
              title: '8. Exclusao de Conta',
              body:
                  'Voce pode excluir sua conta e todos os dados a qualquer '
                  'momento:\n\n'
                  '- No app: Perfil > Zona de Perigo > Excluir conta\n'
                  '- Por e-mail: privacidade@chargemap.com.br\n\n'
                  'A exclusao e permanente e irrecuperavel.',
            ),
            _Section(
              title: '9. Alteracoes',
              body:
                  'Estes termos podem ser alterados a qualquer momento. '
                  'O uso continuado do app apos alteracoes constitui aceitacao.',
            ),
            _Section(
              title: '10. Contato',
              body:
                  'Duvidas: contato@chargemap.com.br\n'
                  'Privacidade: privacidade@chargemap.com.br',
            ),
            SizedBox(height: 32),
          ],
        ),
      ),
    );
  }
}

class _Section extends StatelessWidget {
  final String title;
  final String body;

  const _Section({required this.title, required this.body});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 6),
          Text(
            body,
            style: const TextStyle(fontSize: 14, height: 1.5),
          ),
        ],
      ),
    );
  }
}
