import api from '@/commom/api/axiosConfig';
import type {
  MembroDetalhe,
  MembroRequest,
  MembroResumo,
  PageResponse,
  StatusMembro,
} from '../types/membro.types';

export interface ListarMembrosParams {
  nome?: string;
  status?: StatusMembro;
  cidade?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export const membroApi = {
  listar: (params: ListarMembrosParams = {}): Promise<PageResponse<MembroResumo>> =>
    api.get<PageResponse<MembroResumo>>('/membros', { params }).then(r => r.data),

  buscarPorId: (id: number): Promise<MembroDetalhe> =>
    api.get<MembroDetalhe>(`/membros/${id}`).then(r => r.data),

  buscarFamilia: (id: number): Promise<MembroResumo[]> =>
    api.get<MembroResumo[]>(`/membros/${id}/familia`).then(r => r.data),

  contadores: (): Promise<Record<string, number>> =>
    api.get<Record<string, number>>('/membros/contadores').then(r => r.data),

  criar: (dto: MembroRequest): Promise<MembroDetalhe> =>
    api.post<MembroDetalhe>('/membros', dto).then(r => r.data),

  atualizar: (id: number, dto: MembroRequest): Promise<MembroDetalhe> =>
    api.put<MembroDetalhe>(`/membros/${id}`, dto).then(r => r.data),

  inativar: (id: number, motivo: string): Promise<MembroDetalhe> =>
    api.patch<MembroDetalhe>(`/membros/${id}/inativar`, { motivo }).then(r => r.data),

  transferir: (id: number, igrejaDestino: string): Promise<MembroDetalhe> =>
    api.patch<MembroDetalhe>(`/membros/${id}/transferir`, { igrejaDestino }).then(r => r.data),

  reativar: (id: number): Promise<MembroDetalhe> =>
    api.patch<MembroDetalhe>(`/membros/${id}/reativar`).then(r => r.data),
};
