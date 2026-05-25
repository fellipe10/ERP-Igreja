export type StatusMembro = 'ATIVO' | 'VISITANTE' | 'INATIVO' | 'TRANSFERIDO' | 'FALECIDO';
export type Sexo = 'MASCULINO' | 'FEMININO';
export type EstadoCivil = 'SOLTEIRO' | 'CASADO' | 'DIVORCIADO' | 'VIUVO' | 'UNIAO_ESTAVEL' | 'SEPARADO';
export type FormaIngresso = 'BATISMO' | 'TRANSFERENCIA' | 'ACLAMACAO' | 'RESTAURACAO';
export type TipoVinculo = 'CONJUGE' | 'FILHO' | 'FILHA' | 'PAI' | 'MAE' | 'IRMAO' | 'IRMA' | 'AVO' | 'NETO' | 'OUTRO';

export interface MembroResumo {
  id: number;
  nome: string;
  celular: string | null;
  email: string | null;
  dataNascimento: string | null;
  status: StatusMembro;
  fotoUrl: string | null;
}

export interface MembroDetalhe {
  id: number;

  // Dados pessoais
  nome: string;
  nomeSocial: string | null;
  cpf: string | null;
  rg: string | null;
  dataNascimento: string | null;
  sexo: Sexo | null;
  estadoCivil: EstadoCivil | null;
  profissao: string | null;
  naturalidade: string | null;
  nacionalidade: string | null;
  fotoUrl: string | null;

  // Contato
  email: string | null;
  telefone: string | null;
  celular: string | null;

  // Endereço
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;

  // Status
  status: StatusMembro;
  dataAlteracaoStatus: string | null;
  motivoSaida: string | null;
  igrejaDestino: string | null;

  // Histórico espiritual
  dataConversao: string | null;
  dataBatismoAgua: string | null;
  dataBatismoEspirito: string | null;
  dataIngresso: string | null;
  formaIngresso: FormaIngresso | null;

  // Vínculo familiar
  responsavelId: number | null;
  responsavelNome: string | null;
  tipoVinculo: TipoVinculo | null;
  conjugeId: number | null;
  conjugeNome: string | null;

  // Extras
  observacoes: string | null;
  criadoPor: string | null;
  criadoEm: string;
  atualizadoEm: string;
}

export interface MembroRequest {
  nome: string;
  nomeSocial?: string;
  cpf?: string;
  rg?: string;
  dataNascimento?: string;
  sexo?: Sexo;
  estadoCivil?: EstadoCivil;
  profissao?: string;
  naturalidade?: string;
  nacionalidade?: string;
  fotoUrl?: string;

  email?: string;
  telefone?: string;
  celular?: string;

  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;

  status?: StatusMembro;
  motivoSaida?: string;
  igrejaDestino?: string;

  dataConversao?: string;
  dataBatismoAgua?: string;
  dataBatismoEspirito?: string;
  dataIngresso?: string;
  formaIngresso?: FormaIngresso;

  responsavelId?: number;
  tipoVinculo?: TipoVinculo;
  conjugeId?: number;

  observacoes?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// Labels amigáveis para exibição
export const STATUS_LABELS: Record<StatusMembro, string> = {
  ATIVO: 'Ativo',
  VISITANTE: 'Visitante',
  INATIVO: 'Inativo',
  TRANSFERIDO: 'Transferido',
  FALECIDO: 'Falecido',
};

export const STATUS_COLORS: Record<StatusMembro, string> = {
  ATIVO: '#16a34a',
  VISITANTE: '#2563eb',
  INATIVO: '#6b7280',
  TRANSFERIDO: '#d97706',
  FALECIDO: '#374151',
};

export const FORMA_INGRESSO_LABELS: Record<FormaIngresso, string> = {
  BATISMO: 'Batismo',
  TRANSFERENCIA: 'Transferência',
  ACLAMACAO: 'Aclamação',
  RESTAURACAO: 'Restauração',
};

export const TIPO_VINCULO_LABELS: Record<TipoVinculo, string> = {
  CONJUGE: 'Cônjuge',
  FILHO: 'Filho',
  FILHA: 'Filha',
  PAI: 'Pai',
  MAE: 'Mãe',
  IRMAO: 'Irmão',
  IRMA: 'Irmã',
  AVO: 'Avó/Avô',
  NETO: 'Neto/Neta',
  OUTRO: 'Outro',
};
