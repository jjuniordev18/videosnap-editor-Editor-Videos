export interface User {
  id: string;
  nome: string;
  email: string;
  tipo: string;
  telefone?: string;
  criadoEm: string;
}

export interface Station {
  id: string;
  nome: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  latitude: number;
  longitude: number;
  tipoLocal: string;
  acesso: string;
  horarioFunc: string;
  status: string;
  fonteDado: string;
  verificado: boolean;
  operadorId?: string;
  operador?: Operador;
  connectors: Connector[];
  totalAvaliacoes?: number;
  mediaNota?: number;
}

export interface Connector {
  id: string;
  tipoConector: string;
  potenciaKw: number;
  quantidade: number;
  pago: boolean;
  precoKwh?: number;
}

export interface Operador {
  id: string;
  nome: string;
  logoUrl?: string;
}

export interface Review {
  id: string;
  nota: number;
  comentario?: string;
  criadoEm: string;
  usuario?: User;
  estacao?: Station;
}

export interface Report {
  id: string;
  tipo: string;
  descricao?: string;
  status: string;
  criadoEm: string;
  usuario?: User;
  estacao?: Station;
}

export interface DashboardStats {
  totalEstacoes: number;
  totalUsuarios: number;
  totalAvaliacoes: number;
  reportesAbertos: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
