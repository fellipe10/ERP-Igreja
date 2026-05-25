/**
 * Define o que cada perfil pode acessar no sistema.
 * Ajuste as listas conforme novas funcionalidades forem sendo liberadas.
 */

export type Perfil = 'ADMIN' | 'PASTOR' | 'TESOUREIRO' | 'SECRETARIA' | 'VOLUNTARIO' | 'MEMBRO';

/** Perfis que têm acesso a uma determinada feature */
const PERMISSOES: Record<string, Perfil[]> = {
  // Navegação
  nav_membros:    ['ADMIN', 'PASTOR', 'SECRETARIA'],
  nav_usuarios:   ['ADMIN'],
  nav_financeiro: ['ADMIN', 'PASTOR', 'TESOUREIRO'],

  // Módulos do Dashboard
  mod_membros:      ['ADMIN', 'PASTOR', 'SECRETARIA'],
  mod_financeiro:   ['ADMIN', 'PASTOR', 'TESOUREIRO'],
  mod_celulas:      ['ADMIN', 'PASTOR'],
  mod_comunicacao:  ['ADMIN', 'PASTOR', 'SECRETARIA'],
  mod_estoque:      ['ADMIN', 'PASTOR'],
  mod_rh:           ['ADMIN', 'PASTOR'],
};

/** Retorna true se o perfil tem permissão para a feature */
export function pode(perfil: string | undefined, feature: string): boolean {
  if (!perfil) return false;
  const lista = PERMISSOES[feature];
  if (!lista) return false;
  return lista.includes(perfil as Perfil);
}
