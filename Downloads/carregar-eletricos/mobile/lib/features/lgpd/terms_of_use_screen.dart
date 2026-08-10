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
              'Termos de Uso - ChargeMap Brasil',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 8),
            Text(
              'Ultima atualizacao: 10 de agosto de 2026',
              style: TextStyle(color: Colors.grey),
            ),
            SizedBox(height: 24),
            _Section(
              title: '1. Aceitacao',
              body:
                  'Ao usar o ChargeMap Brasil, voce concorda com estes Termos de Uso. '
                  'Se nao concorda, nao utilize o aplicativo.',
            ),
            _Section(
              title: '2. Descricao do Servico',
              body:
                  'O ChargeMap Brasil e um aplicativo gratuito para mapeamento e '
                  'compartilhamento de estacoes de carregamento de veiculos eletricos '
                  'no Brasil.',
            ),
            _Section(
              title: '3. Responsabilidades do Usuario',
              body:
                  '- Fornecer dados veridicos no cadastro\n'
                  '- Manter a seguranca da sua senha\n'
                  '- Reportar apenas informacoes verdadeiras\n'
                  '- Nao usar o app para fins ilegais',
            ),
            _Section(
              title: '4. Conteudo Gerado pelo Usuario',
              body:
                  'Avaliacoes e reports sao de responsabilidade de quem os publica. '
                  'O ChargeMap reserva-se o direito de remover conteudo ofensivo, '
                  'falso ou que viole estes termos.',
            ),
            _Section(
              title: '5. Disponibilidade',
              body:
                  'O servico e fornecido "como esta", sem garantia de disponibilidade '
                  'continua. Podemos realizar manutencoes sem aviso previo.',
            ),
            _Section(
              title: '6. Limitacao de Responsabilidade',
              body:
                  'O ChargeMap nao se responsabiliza por:\n\n'
                  '- Informacoes incorretas cadastradas por usuarios\n'
                  '- Danos decorrentes do uso do aplicativo\n'
                  '- Interrupcoes temporarias do servico',
            ),
            _Section(
              title: '7. Alteracoes',
              body:
                  'Estes termos podem ser alterados a qualquer momento. '
                  'O uso continuado do app apos alteracoes constitui aceitacao.',
            ),
            _Section(
              title: '8. Exclusao de Conta',
              body:
                  'Voce pode excluir sua conta e todos os seus dados a qualquer '
              'momento pela tela de Perfil > Zona de Perigo > Excluir conta. '
              'A exclusao e permanente e irrecuperavel.',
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
      padding: const EdgeInsets.only(bottom: 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            body,
            style: const TextStyle(
              fontSize: 14,
              height: 1.6,
            ),
          ),
        ],
      ),
    );
  }
}
