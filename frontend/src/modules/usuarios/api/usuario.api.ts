import api from '@/commom/api/axiosConfig';
import type { UsuarioRequest, UsuarioResponse } from '../types/usuario.types';

export const usuarioApi = {
  listar: (): Promise<UsuarioResponse[]> =>
    api.get<UsuarioResponse[]>('/usuarios').then(r => r.data),

  criar: (dto: UsuarioRequest): Promise<UsuarioResponse> =>
    api.post<UsuarioResponse>('/usuarios', dto).then(r => r.data),

  atualizar: (id: number, dto: UsuarioRequest): Promise<UsuarioResponse> =>
    api.put<UsuarioResponse>(`/usuarios/${id}`, dto).then(r => r.data),

  toggleAtivo: (id: number): Promise<UsuarioResponse> =>
    api.patch<UsuarioResponse>(`/usuarios/${id}/toggle-ativo`).then(r => r.data),
};
