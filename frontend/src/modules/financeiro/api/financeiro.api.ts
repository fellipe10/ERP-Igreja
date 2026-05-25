import api from '@/commom/api/axiosConfig';
import type {
  Anexo,
  CategoriaFinanceira,
  CentroCusto,
  LancamentoRecorrente,
  LancamentoRequest,
  LancamentoResponse,
  Orcamento,
  PageResponse,
  PeriodoFinanceiro,
  RelatorioAnual,
  RelatorioMensal,
  TipoLancamento,
  StatusLancamento,
} from '../types/financeiro.types';

export interface ListarLancamentosParams {
  tipo?: TipoLancamento;
  competencia?: string;
  membroId?: number;
  categoriaId?: number;
  centroCustoId?: number;
  status?: StatusLancamento;
  page?: number;
  size?: number;
}

export const financeiroApi = {
  // ── Categorias ─────────────────────────────────────────────────────────────
  listarCategorias: (tipo?: TipoLancamento): Promise<CategoriaFinanceira[]> =>
    api.get<CategoriaFinanceira[]>('/financeiro/categorias', { params: tipo ? { tipo } : {} }).then(r => r.data),

  criarCategoria: (dto: Partial<CategoriaFinanceira>): Promise<CategoriaFinanceira> =>
    api.post<CategoriaFinanceira>('/financeiro/categorias', dto).then(r => r.data),

  atualizarCategoria: (id: number, dto: Partial<CategoriaFinanceira>): Promise<CategoriaFinanceira> =>
    api.put<CategoriaFinanceira>(`/financeiro/categorias/${id}`, dto).then(r => r.data),

  desativarCategoria: (id: number): Promise<void> =>
    api.delete(`/financeiro/categorias/${id}`).then(() => undefined),

  // ── Lançamentos ────────────────────────────────────────────────────────────
  listar: (params: ListarLancamentosParams = {}): Promise<PageResponse<LancamentoResponse>> =>
    api.get<PageResponse<LancamentoResponse>>('/financeiro/lancamentos', { params }).then(r => r.data),

  buscarPorId: (id: number): Promise<LancamentoResponse> =>
    api.get<LancamentoResponse>(`/financeiro/lancamentos/${id}`).then(r => r.data),

  historicoMembro: (membroId: number): Promise<LancamentoResponse[]> =>
    api.get<LancamentoResponse[]>(`/financeiro/lancamentos/membro/${membroId}`).then(r => r.data),

  criar: (dto: LancamentoRequest): Promise<LancamentoResponse> =>
    api.post<LancamentoResponse>('/financeiro/lancamentos', dto).then(r => r.data),

  atualizar: (id: number, dto: LancamentoRequest): Promise<LancamentoResponse> =>
    api.put<LancamentoResponse>(`/financeiro/lancamentos/${id}`, dto).then(r => r.data),

  cancelar: (id: number, motivo: string): Promise<LancamentoResponse> =>
    api.patch<LancamentoResponse>(`/financeiro/lancamentos/${id}/cancelar`, { motivo }).then(r => r.data),

  // ── Relatório mensal ───────────────────────────────────────────────────────
  relatorioMensal: (competencia: string): Promise<RelatorioMensal> =>
    api.get<RelatorioMensal>('/financeiro/lancamentos/relatorio/mensal', { params: { competencia } }).then(r => r.data),

  // ── Centros de Custo ───────────────────────────────────────────────────────
  listarCentrosCusto: (): Promise<CentroCusto[]> =>
    api.get<CentroCusto[]>('/financeiro/centros-custo').then(r => r.data),

  criarCentroCusto: (dto: Partial<CentroCusto>): Promise<CentroCusto> =>
    api.post<CentroCusto>('/financeiro/centros-custo', dto).then(r => r.data),

  atualizarCentroCusto: (id: number, dto: Partial<CentroCusto>): Promise<CentroCusto> =>
    api.put<CentroCusto>(`/financeiro/centros-custo/${id}`, dto).then(r => r.data),

  desativarCentroCusto: (id: number): Promise<void> =>
    api.delete(`/financeiro/centros-custo/${id}`).then(() => undefined),

  // ── Períodos Financeiros ───────────────────────────────────────────────────
  listarPeriodos: (): Promise<PeriodoFinanceiro[]> =>
    api.get<PeriodoFinanceiro[]>('/financeiro/periodos').then(r => r.data),

  fecharPeriodo: (competencia: string): Promise<PeriodoFinanceiro> =>
    api.post<PeriodoFinanceiro>(`/financeiro/periodos/${competencia}/fechar`).then(r => r.data),

  reabrirPeriodo: (competencia: string): Promise<PeriodoFinanceiro> =>
    api.post<PeriodoFinanceiro>(`/financeiro/periodos/${competencia}/reabrir`).then(r => r.data),

  // ── Lançamentos Recorrentes ────────────────────────────────────────────────
  listarRecorrentes: (): Promise<LancamentoRecorrente[]> =>
    api.get<LancamentoRecorrente[]>('/financeiro/lancamentos/recorrentes').then(r => r.data),

  criarRecorrente: (dto: Partial<LancamentoRecorrente>): Promise<LancamentoRecorrente> =>
    api.post<LancamentoRecorrente>('/financeiro/lancamentos/recorrentes', dto).then(r => r.data),

  atualizarRecorrente: (id: number, dto: Partial<LancamentoRecorrente>): Promise<LancamentoRecorrente> =>
    api.put<LancamentoRecorrente>(`/financeiro/lancamentos/recorrentes/${id}`, dto).then(r => r.data),

  desativarRecorrente: (id: number): Promise<void> =>
    api.delete(`/financeiro/lancamentos/recorrentes/${id}`).then(() => undefined),

  gerarRecorrentesParaCompetencia: (competencia: string): Promise<void> =>
    api.post('/financeiro/lancamentos/recorrentes/gerar', { competencia }).then(() => undefined),

  // ── Orçamento ──────────────────────────────────────────────────────────────
  listarOrcamento: (competencia: string): Promise<Orcamento[]> =>
    api.get<Orcamento[]>('/financeiro/orcamento', { params: { competencia } }).then(r => r.data),

  salvarOrcamento: (dto: Partial<Orcamento>): Promise<Orcamento> =>
    api.post<Orcamento>('/financeiro/orcamento', dto).then(r => r.data),

  excluirOrcamento: (id: number): Promise<void> =>
    api.delete(`/financeiro/orcamento/${id}`).then(() => undefined),

  // ── Anexos ────────────────────────────────────────────────────────────────
  listarAnexos: (lancamentoId: number): Promise<Anexo[]> =>
    api.get<Anexo[]>(`/financeiro/lancamentos/${lancamentoId}/anexos`).then(r => r.data),

  uploadAnexo: (lancamentoId: number, file: File): Promise<Anexo> => {
    const form = new FormData();
    form.append('file', file);
    return api
      .post<Anexo>(`/financeiro/lancamentos/${lancamentoId}/anexos`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(r => r.data);
  },

  downloadAnexoUrl: (lancamentoId: number, anexoId: number): string =>
    `/api/financeiro/lancamentos/${lancamentoId}/anexos/${anexoId}/download`,

  excluirAnexo: (lancamentoId: number, anexoId: number): Promise<void> =>
    api.delete(`/financeiro/lancamentos/${lancamentoId}/anexos/${anexoId}`).then(() => undefined),

  // ── Relatório Anual ────────────────────────────────────────────────────────
  relatorioAnual: (ano: number): Promise<RelatorioAnual> =>
    api.get<RelatorioAnual>('/financeiro/lancamentos/relatorio/anual', { params: { ano } }).then(r => r.data),

  // ── Export Excel ──────────────────────────────────────────────────────────
  exportarExcel: (competencia: string): Promise<Blob> =>
    api
      .get<Blob>('/financeiro/lancamentos/exportar/excel', {
        params: { competencia },
        responseType: 'blob',
      })
      .then(r => r.data),
};
