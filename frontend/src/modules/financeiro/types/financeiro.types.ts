export type TipoLancamento = 'RECEITA' | 'DESPESA';

export type FormaPagamento =
  | 'DINHEIRO'
  | 'PIX'
  | 'BOLETO'
  | 'CARTAO_DEBITO'
  | 'CARTAO_CREDITO'
  | 'TRANSFERENCIA';

export type StatusLancamento = 'CONFIRMADO' | 'PENDENTE' | 'CANCELADO';

export type TipoDocumento =
  | 'RECIBO'
  | 'NOTA_FISCAL'
  | 'CUPOM_FISCAL'
  | 'COMPROVANTE_CARTAO'
  | 'COMPROVANTE_PIX'
  | 'TRANSFERENCIA_BANCARIA'
  | 'DECLARACAO'
  | 'SEM_DOCUMENTO';

// ── Período Financeiro ───────────────────────────────────────────────────────

export interface PeriodoFinanceiro {
  competencia: string;
  fechado: boolean;
  fechadoPor?: string;
  fechadoEm?: string;
}

// ── Centro de Custo ──────────────────────────────────────────────────────────

export interface CentroCusto {
  id: number;
  nome: string;
  descricao?: string;
  ativo: boolean;
}

// ── Categoria ────────────────────────────────────────────────────────────────

export interface CategoriaFinanceira {
  id: number;
  nome: string;
  tipo: TipoLancamento;
  descricao?: string;
  ativa: boolean;
}

// ── Lançamento ───────────────────────────────────────────────────────────────

export interface LancamentoResponse {
  id: number;
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  dataLancamento: string;
  competencia: string;
  categoriaId: number;
  categoriaNome: string;
  membroId?: number;
  membroNome?: string;
  centroCustoId?: number;
  centroCustoNome?: string;
  formaPagamento: FormaPagamento;
  status: StatusLancamento;
  numeroRecibo?: string;
  tipoDocumento?: TipoDocumento;
  numeroDocumento?: string;
  observacoes?: string;
  motivoCancelamento?: string;
  criadoPor?: string;
  atualizadoPor?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface LancamentoRequest {
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  dataLancamento: string;
  competencia?: string;
  categoriaId: number;
  membroId?: number;
  centroCustoId?: number;
  tipoDocumento?: TipoDocumento;
  numeroDocumento?: string;
  formaPagamento?: FormaPagamento;
  status?: StatusLancamento;
  observacoes?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ── Relatório ────────────────────────────────────────────────────────────────

export interface ItemCategoria {
  categoria: string;
  total: number;
}

export interface RelatorioMensal {
  competencia: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
  saldoAcumulado: number;
  receitasPorCategoria: ItemCategoria[];
  despesasPorCategoria: ItemCategoria[];
  despesasPorCentroCusto: ItemCategoria[];
}

// ── Lançamento Recorrente ────────────────────────────────────────────────────

export interface LancamentoRecorrente {
  id?: number;
  descricao: string;
  valor: number;
  tipo: TipoLancamento;
  diaVencimento: number;
  categoriaId: number;
  categoriaNome?: string;
  centroCustoId?: number;
  centroCustoNome?: string;
  membroId?: number;
  formaPagamento?: FormaPagamento;
  tipoDocumento?: TipoDocumento;
  observacoes?: string;
  ativo?: boolean;
  criadoPor?: string;
  criadoEm?: string;
}

// ── Orçamento ────────────────────────────────────────────────────────────────

export interface Orcamento {
  id?: number;
  competencia: string;
  categoriaId: number;
  categoriaNome?: string;
  categoriaTipo?: TipoLancamento;
  valorPlanejado: number;
  valorRealizado?: number;
  percentualUtilizado?: number;
}

// ── Anexo ────────────────────────────────────────────────────────────────────

export interface Anexo {
  id: number;
  lancamentoId: number;
  nomeArquivo: string;
  contentType: string;
  tamanho: number;
  uploadPor?: string;
  uploadEm?: string;
}

// ── Relatório Anual ──────────────────────────────────────────────────────────

export interface ResumoMensal {
  competencia: string;
  mesNome: string;
  receitas: number;
  despesas: number;
  saldo: number;
}

export interface RelatorioAnual {
  ano: number;
  totalAnualReceitas: number;
  totalAnualDespesas: number;
  saldoAnual: number;
  meses: ResumoMensal[];
}

// ── Labels e cores ───────────────────────────────────────────────────────────

export const FORMA_PAGAMENTO_LABELS: Record<FormaPagamento, string> = {
  DINHEIRO:       'Dinheiro',
  PIX:            'PIX',
  BOLETO:         'Boleto',
  CARTAO_DEBITO:  'Cartão Débito',
  CARTAO_CREDITO: 'Cartão Crédito',
  TRANSFERENCIA:  'Transferência',
};

export const STATUS_LANCAMENTO_LABELS: Record<StatusLancamento, string> = {
  CONFIRMADO: 'Confirmado',
  PENDENTE:   'Pendente',
  CANCELADO:  'Cancelado',
};

export const STATUS_LANCAMENTO_COLORS: Record<StatusLancamento, string> = {
  CONFIRMADO: '#16a34a',
  PENDENTE:   '#d97706',
  CANCELADO:  '#dc2626',
};

export const TIPO_DOCUMENTO_LABELS: Record<TipoDocumento, string> = {
  RECIBO:               'Recibo',
  NOTA_FISCAL:          'Nota Fiscal',
  CUPOM_FISCAL:         'Cupom Fiscal',
  COMPROVANTE_CARTAO:   'Comprovante Cartão',
  COMPROVANTE_PIX:      'Comprovante PIX',
  TRANSFERENCIA_BANCARIA: 'Transferência Bancária',
  DECLARACAO:           'Declaração',
  SEM_DOCUMENTO:        'Sem Documento',
};
