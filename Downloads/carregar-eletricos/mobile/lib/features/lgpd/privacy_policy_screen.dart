import 'package:flutter/material.dart';
import '../../core/theme.dart';

class PrivacyPolicyScreen extends StatelessWidget {
  const PrivacyPolicyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Politica de Privacidade'),
      ),
      body: const SingleChildScrollView(
        padding: EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Politica de Privacidade - ChargeMap Brasil',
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
              title: '1. Dados Coletados',
              body:
                  'Coletamos apenas os dados necessarios para o funcionamento do aplicativo:\n\n'
                  '- Nome e e-mail (cadastro)\n'
                  '- Telefone (opcional)\n'
                  '- Localizacao (somente com permissao explicita)\n'
                  '- Avaliacoes e reports publicados por voce',
            ),
            _Section(
              title: '2. Uso dos Dados',
              body:
                  'Seus dados sao utilizados para:\n\n'
                  '- Autenticacao e gestao da sua conta\n'
                  '- Exibicao de estacoes de carregamento proximas\n'
                  '- Exibicao das suas avaliacoes e reports\n'
                  '- Melhoria do servico',
            ),
            _Section(
              title: '3. Compartilhamento',
              body:
                  'Nao compartilhamos seus dados pessoais com terceiros, '
                  'exceto quando exigido por lei ou por ordem judicial.',
            ),
            _Section(
              title: '4. Armazenamento',
              body:
                  'Seus dados sao armazenados em servidores seguros (Supabase) '
                  'e criptografados. Senhas sao armazenadas com hash bcrypt.',
            ),
            _Section(
              title: '5. Seus Direitos (LGPD)',
              body:
                  'Voce tem direito a:\n\n'
                  '- Acessar seus dados pessoais\n'
                  '- Corrigir dados incorretos\n'
                  '- Excluir sua conta e dados permanentemente\n'
                  '- Revogar consentimentos a qualquer momento\n'
                  '- Solicitar portabilidade dos dados',
            ),
            _Section(
              title: '6. Localizacao',
              body:
                  'A localizacao e usada apenas para mostrar estacoes proximas '
                  'e NUNCA e compartilhada com terceiros. Voce pode desativar '
                  'o acesso a localizacao a qualquer momento nas configuracoes '
                  'do seu dispositivo.',
            ),
            _Section(
              title: '7. Seguranca',
              body:
                  'Adotamos medidas de seguranca para proteger seus dados:\n\n'
                  '- Senhas com hash bcrypt (nunca em texto plano)\n'
                  '- Tokens JWT com expiracao curta\n'
                  '- Conexao HTTPS obrigatoria\n'
                  '- Rate limiting para prevenir abusos',
            ),
            _Section(
              title: '8. Contato',
              body:
                  'Em caso de duvidas sobre esta politica, entre em contato '
                  'atraves do e-mail: privacidade@chargemap.com.br',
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
