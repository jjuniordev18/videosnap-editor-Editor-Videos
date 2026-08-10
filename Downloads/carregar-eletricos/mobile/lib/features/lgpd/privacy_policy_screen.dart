import 'package:flutter/material.dart';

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
              'Politica de Privacidade',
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
              title: '1. Dados Coletados',
              body:
                  'Coletamos apenas os dados estritamente necessarios:\n\n'
                  '- Nome completo (obrigatorio)\n'
                  '- E-mail (obrigatorio)\n'
                  '- Senha (obrigatoria, armazenada com hash bcrypt)\n'
                  '- Telefone (opcional)\n'
                  '- Localizacao GPS (opcional, com permissao explicita)\n'
                  '- Avaliacoes, reports e fotos (opcionais, enviados por voce)\n\n'
                  'Nao coletamos dados sensiveis (saude, biometricos, financeiros).',
            ),
            _Section(
              title: '2. Finalidade',
              body:
                  'Seus dados sao utilizados para:\n\n'
                  '- Autenticacao e gestao da sua conta\n'
                  '- Exibir estacoes de carregamento proximas\n'
                  '- Publicar suas avaliacoes e reports\n'
                  '- Melhorar o servico (dados agregados, nao identificaveis)\n\n'
                  'Seus dados NUNCA serao vendidos ou compartilhados com terceiros para fins comerciais.',
            ),
            _Section(
              title: '3. Base Legal',
              body:
                  '- Consentimento: autorizacao para localizacao e conteudo enviado\n'
                  '- Execucao de contrato: fornecimento do servico solicitado\n'
                  '- Legitimo interesse: prevencao de fraudes e seguranca',
            ),
            _Section(
              title: '4. Compartilhamento',
              body:
                  'Nao vendemos, alugamos ou compartilhamos seus dados pessoais, '
                  'exceto por exigencia legal ou ordem judicial.',
            ),
            _Section(
              title: '5. Armazenamento e Seguranca',
              body:
                  '- Senhas com hash bcrypt (nunca em texto plano)\n'
                  '- Tokens JWT com expiracao curta (15 minutos)\n'
                  '- Conexao HTTPS obrigatoria\n'
                  '- Rate limiting para prevenir abusos\n'
                  '- Dados mantidos enquanto sua conta estiver ativa',
            ),
            _Section(
              title: '6. Seus Direitos (LGPD)',
              body:
                  'Voce tem direito a:\n\n'
                  '- Acessar seus dados pessoais\n'
                  '- Corrigir dados incorretos\n'
                  '- Excluir sua conta e dados permanentemente\n'
                  '- Revogar consentimentos a qualquer momento\n'
                  '- Solicitar portabilidade dos dados\n\n'
                  'Para exercer seus direitos: privacidade@chargemap.com.br',
            ),
            _Section(
              title: '7. Localizacao',
              body:
                  'A localizacao e opcional e so e solicitada com sua autorizacao '
                  'explicita. E usada apenas para mostrar estacoes proximas e '
                  'NAO e compartilhada com terceiros. Voce pode revogar o acesso '
                  'a qualquer momento nas configuracoes do seu dispositivo.',
            ),
            _Section(
              title: '8. Menores de Idade',
              body:
                  'O ChargeMap e destinado a maiores de 16 anos. Nao coletamos '
                  'intencionalmente dados de menores.',
            ),
            _Section(
              title: '9. Contato',
              body:
                  'Duvidas ou solicitacoes: privacidade@chargemap.com.br',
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
