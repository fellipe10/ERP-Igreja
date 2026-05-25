export type Perfil = 'ADMIN' | 'PASTOR' | 'TESOUREIRO' | 'SECRETARIA' | 'VOLUNTARIO' | 'MEMBRO';

export const PERFIL_LABELS: Record<Perfil, string> = {
  ADMIN:      'Administrador',
  PASTOR:     'Pastor',
  TESOUREIRO: 'Tesoureiro',
  SECRETARIA: 'Secretaria',
  VOLUNTARIO: 'Voluntário',
  MEMBRO:     'Membro',
};

export const PERFIL_COLORS: Record<Perfil, string> = {
  ADMIN:      '#4338ca',
  PASTOR:     '#0891b2',
  TESOUREIRO: '#16a34a',
  SECRETARIA: '#d97706',
  VOLUNTARIO: '#6b7280',
  MEMBRO:     '#9ca3af',
};

export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  ativo: boolean;
  createdAt: string;
}

export interface UsuarioRequest {
  nome: string;
  email: string;
  senha?: string;
  perfil: Perfil;
}
