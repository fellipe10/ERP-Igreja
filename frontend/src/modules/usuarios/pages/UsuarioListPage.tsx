import { useState, useEffect } from 'react';
import { usuarioApi } from '../api/usuario.api';
import type { UsuarioResponse, UsuarioRequest, Perfil } from '../types/usuario.types';
import { PERFIL_LABELS, PERFIL_COLORS } from '../types/usuario.types';

const PERFIS: Perfil[] = ['ADMIN', 'PASTOR', 'TESOUREIRO', 'SECRETARIA', 'VOLUNTARIO', 'MEMBRO'];

const formVazio = (): UsuarioRequest => ({
  nome: '', email: '', senha: '', perfil: 'VOLUNTARIO',
});

export default function UsuarioListPage() {
  const [usuarios, setUsuarios]   = useState<UsuarioResponse[]>([]);
  const [loading, setLoading]     = useState(true);
  const [erro, setErro]           = useState('');

  // Modal
  const [modal, setModal]         = useState<'criar' | 'editar' | null>(null);
  const [selecionado, setSelecionado] = useState<UsuarioResponse | null>(null);
  const [form, setForm]           = useState<UsuarioRequest>(formVazio());
  const [salvando, setSalvando]   = useState(false);
  const [erroForm, setErroForm]   = useState('');

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setLoading(true);
    setErro('');
    try {
      setUsuarios(await usuarioApi.listar());
    } catch {
      setErro('Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  }

  function abrirCriar() {
    setForm(formVazio());
    setSelecionado(null);
    setErroForm('');
    setModal('criar');
  }

  function abrirEditar(u: UsuarioResponse) {
    setForm({ nome: u.nome, email: u.email, senha: '', perfil: u.perfil });
    setSelecionado(u);
    setErroForm('');
    setModal('editar');
  }

  async function handleSalvar() {
    setErroForm('');
    if (!form.nome.trim() || !form.email.trim()) {
      setErroForm('Nome e e-mail são obrigatórios.');
      return;
    }
    if (modal === 'criar' && !form.senha?.trim()) {
      setErroForm('Senha é obrigatória para novos usuários.');
      return;
    }

    setSalvando(true);
    try {
      if (modal === 'criar') {
        const novo = await usuarioApi.criar(form);
        setUsuarios(prev => [...prev, novo]);
      } else if (selecionado) {
        const atualizado = await usuarioApi.atualizar(selecionado.id, form);
        setUsuarios(prev => prev.map(u => u.id === atualizado.id ? atualizado : u));
      }
      setModal(null);
    } catch (err: any) {
      const msg = err?.response?.data?.message || '';
      if (msg.includes('e-mail') || msg.includes('email')) {
        setErroForm('Este e-mail já está em uso.');
      } else {
        setErroForm('Erro ao salvar. Tente novamente.');
      }
    } finally {
      setSalvando(false);
    }
  }

  async function handleToggleAtivo(u: UsuarioResponse) {
    const acao = u.ativo ? 'inativar' : 'reativar';
    if (!confirm(`Deseja ${acao} o usuário ${u.nome}?`)) return;
    try {
      const atualizado = await usuarioApi.toggleAtivo(u.id);
      setUsuarios(prev => prev.map(x => x.id === atualizado.id ? atualizado : x));
    } catch {
      alert('Erro ao alterar status do usuário.');
    }
  }

  function fmtData(valor: string): string {
    return new Date(valor).toLocaleDateString('pt-BR');
  }

  return (
    <div style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#111827' }}>Usuários</h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 14 }}>
            {usuarios.length} {usuarios.length === 1 ? 'usuário' : 'usuários'} cadastrados
          </p>
        </div>
        <button onClick={abrirCriar} style={btnPrimary}>+ Novo Usuário</button>
      </div>

      {/* Erro */}
      {erro && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 16 }}>
          {erro}
        </div>
      )}

      {/* Tabela */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={th}>Nome</th>
              <th style={th}>E-mail</th>
              <th style={th}>Perfil</th>
              <th style={th}>Cadastro</th>
              <th style={th}>Status</th>
              <th style={th}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Carregando...</td></tr>
            ) : usuarios.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Nenhum usuário encontrado.</td></tr>
            ) : (
              usuarios.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6', opacity: u.ativo ? 1 : 0.6 }}>
                  <td style={td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '50%',
                        background: PERFIL_COLORS[u.perfil] + '20',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: 700, color: PERFIL_COLORS[u.perfil], flexShrink: 0,
                      }}>
                        {u.nome.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500, color: '#111827' }}>{u.nome}</span>
                    </div>
                  </td>
                  <td style={{ ...td, color: '#6b7280' }}>{u.email}</td>
                  <td style={td}>
                    <span style={{
                      padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                      background: PERFIL_COLORS[u.perfil] + '15',
                      color: PERFIL_COLORS[u.perfil],
                    }}>
                      {PERFIL_LABELS[u.perfil]}
                    </span>
                  </td>
                  <td style={{ ...td, color: '#6b7280' }}>{fmtData(u.createdAt)}</td>
                  <td style={td}>
                    <span style={{
                      padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                      background: u.ativo ? '#dcfce7' : '#f3f4f6',
                      color: u.ativo ? '#16a34a' : '#6b7280',
                    }}>
                      {u.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td style={td}>
                    <button onClick={() => abrirEditar(u)} style={btnLink}>Editar</button>
                    <button
                      onClick={() => handleToggleAtivo(u)}
                      style={{ ...btnLink, color: u.ativo ? '#ef4444' : '#16a34a' }}
                    >
                      {u.ativo ? 'Inativar' : 'Reativar'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Criar / Editar */}
      {modal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#fff', borderRadius: 12, padding: 28,
            width: '100%', maxWidth: 440, boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#111827' }}>
                {modal === 'criar' ? 'Novo Usuário' : 'Editar Usuário'}
              </h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#6b7280' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Campo label="Nome completo">
                <input
                  type="text"
                  value={form.nome}
                  onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                  placeholder="Ex: João da Silva"
                  style={inputStyle}
                />
              </Campo>

              <Campo label="E-mail">
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="joao@igreja.com"
                  style={inputStyle}
                />
              </Campo>

              <Campo label={modal === 'criar' ? 'Senha' : 'Nova senha (deixe em branco para manter)'}>
                <input
                  type="password"
                  value={form.senha}
                  onChange={e => setForm(f => ({ ...f, senha: e.target.value }))}
                  placeholder="••••••••"
                  style={inputStyle}
                />
              </Campo>

              <Campo label="Perfil de acesso">
                <select
                  value={form.perfil}
                  onChange={e => setForm(f => ({ ...f, perfil: e.target.value as Perfil }))}
                  style={inputStyle}
                >
                  {PERFIS.map(p => (
                    <option key={p} value={p}>{PERFIL_LABELS[p]}</option>
                  ))}
                </select>
              </Campo>

              {erroForm && (
                <p style={{
                  margin: 0, fontSize: 13, color: '#dc2626',
                  background: '#fef2f2', border: '1px solid #fecaca',
                  borderRadius: 6, padding: '8px 12px',
                }}>
                  {erroForm}
                </p>
              )}

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                <button onClick={() => setModal(null)} style={btnSecondary}>Cancelar</button>
                <button onClick={handleSalvar} disabled={salvando} style={btnPrimary}>
                  {salvando ? 'Salvando...' : modal === 'criar' ? 'Criar Usuário' : 'Salvar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{label}</label>
      {children}
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────────────────

const th: React.CSSProperties = {
  textAlign: 'left', padding: '11px 16px',
  fontSize: 11, fontWeight: 600, color: '#6b7280',
  textTransform: 'uppercase', letterSpacing: '0.05em',
};

const td: React.CSSProperties = {
  padding: '12px 16px', fontSize: 14, color: '#111827', verticalAlign: 'middle',
};

const btnPrimary: React.CSSProperties = {
  padding: '8px 18px', background: '#4338ca', color: '#fff',
  border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14,
};

const btnSecondary: React.CSSProperties = {
  padding: '8px 16px', background: '#fff', color: '#374151',
  border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontSize: 14,
};

const btnLink: React.CSSProperties = {
  background: 'none', border: 'none', color: '#4338ca',
  cursor: 'pointer', fontWeight: 500, fontSize: 13, padding: '2px 8px',
};

const inputStyle: React.CSSProperties = {
  padding: '8px 12px', border: '1px solid #d1d5db',
  borderRadius: 8, fontSize: 14, outline: 'none',
  width: '100%', boxSizing: 'border-box',
};
