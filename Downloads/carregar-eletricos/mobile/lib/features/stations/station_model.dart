class Station {
  final String id;
  final String nome;
  final String endereco;
  final String cidade;
  final String estado;
  final String cep;
  final double latitude;
  final double longitude;
  final String tipoLocal;
  final String acesso;
  final String horarioFunc;
  final String status;
  final String fonteDado;
  final bool verificado;
  final String? operadorId;
  final Operador? operador;
  final List<Connector> connectors;
  final int? totalAvaliacoes;
  final double? mediaNota;
  final double? distance;

  Station({
    required this.id,
    required this.nome,
    required this.endereco,
    required this.cidade,
    required this.estado,
    required this.cep,
    required this.latitude,
    required this.longitude,
    required this.tipoLocal,
    required this.acesso,
    required this.horarioFunc,
    required this.status,
    required this.fonteDado,
    required this.verificado,
    this.operadorId,
    this.operador,
    this.connectors = const [],
    this.totalAvaliacoes,
    this.mediaNota,
    this.distance,
  });

  factory Station.fromJson(Map<String, dynamic> json) {
    return Station(
      id: json['id'],
      nome: json['nome'] ?? '',
      endereco: json['endereco'] ?? '',
      cidade: json['cidade'] ?? '',
      estado: json['estado'] ?? '',
      cep: json['cep'] ?? '',
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      tipoLocal: json['tipoLocal'] ?? json['tipo_local'] ?? '',
      acesso: json['acesso'] ?? '',
      horarioFunc: json['horarioFunc'] ?? json['horario_func'] ?? '',
      status: json['status'] ?? 'ativa',
      fonteDado: json['fonteDado'] ?? json['fonte_dado'] ?? '',
      verificado: json['verificado'] ?? false,
      operadorId: json['operadorId'] ?? json['operador_id'],
      operador: json['operador'] != null
          ? Operador.fromJson(json['operador'])
          : null,
      connectors: (json['connectors'] as List?)
              ?.map((c) => Connector.fromJson(c))
              .toList() ??
          [],
      totalAvaliacoes: json['totalAvaliacoes'],
      mediaNota: json['mediaNota']?.toDouble(),
      distance: json['distance']?.toDouble(),
    );
  }

  String get tiposConectores =>
      connectors.map((c) => c.tipoConector).toSet().join(', ');

  String get potenciaMaxima {
    if (connectors.isEmpty) return '-';
    final max = connectors.map((c) => c.potenciaKw).reduce((a, b) => a > b ? a : b);
    return '${max.round()} kW';
  }
}

class Connector {
  final String id;
  final String tipoConector;
  final double potenciaKw;
  final int quantidade;
  final bool pago;
  final double? precoKwh;

  Connector({
    required this.id,
    required this.tipoConector,
    required this.potenciaKw,
    required this.quantidade,
    required this.pago,
    this.precoKwh,
  });

  factory Connector.fromJson(Map<String, dynamic> json) {
    return Connector(
      id: json['id'],
      tipoConector: json['tipoConector'] ?? json['tipo_conector'] ?? '',
      potenciaKw: (json['potenciaKw'] ?? json['potencia_kw'] ?? 0).toDouble(),
      quantidade: json['quantidade'] ?? 1,
      pago: json['pago'] ?? false,
      precoKwh: json['precoKwh']?.toDouble() ?? json['preco_kwh']?.toDouble(),
    );
  }
}

class Operador {
  final String id;
  final String nome;
  final String? logoUrl;

  Operador({required this.id, required this.nome, this.logoUrl});

  factory Operador.fromJson(Map<String, dynamic> json) {
    return Operador(
      id: json['id'],
      nome: json['nome'] ?? '',
      logoUrl: json['logoUrl'] ?? json['logo_url'],
    );
  }
}
