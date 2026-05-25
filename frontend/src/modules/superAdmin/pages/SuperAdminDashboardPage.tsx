import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { superAdminApi_ } from '../api/superAdmin.api';
import type { TenantItem, CreateTenantPayload } from '../api/superAdmin.api';

export default function SuperAdminDashboardPage() {
  const navigate = useNavigate();

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('erp_super_admin_user') || '{}'); }
    catch { return {}; }
  })();

  const [igrejas, setIgrejas]         = useState<TenantItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [erro, setErro]               = useState('');
  const [modalAberto, setModalAberto]         = useState(false);
  const [acessando, setAcessando]             = useState<string | null>(null);
  const [togglingAtivo, setTogglingAtivo]     = useState<string | null>(null);

  // Modal de exclusão
  const [modalExcluir, setModalExcluir]       = useState<TenantItem | null>(null);
  const [senhaExclusao, setSenhaExclusao]     = useState('');
  const [excluindo, setExcluindo]             = useState(false);
  const [erroExclusao, setErroExclusao]       = useState('');

  // Form nova igreja
  const [novoNome, setNovoNome]   = useState('');
  const [novoSlug, setNovoSlug]   = useState('');
  const [criando, setCriando]     = useState(false);
  const [erroForm, setErroForm]   = useState('');
  const [sucesso, setSucesso]     = useState('');

  // Modal de credenciais iniciais (exibido após criar uma nova igreja)
  const [modalCredenciais, setModalCredenciais] = useState<{
    nome: string; slug: string; email: string; senha: string;
  } | null>(null);

  useEffect(() => { carregarIgrejas(); }, []);

  async function carregarIgrejas() {
    setLoading(true);
    setErro('');
    try {
      const data = await superAdminApi_.listarIgrejas();
      setIgrejas(data);
    } catch {
      setErro('Erro ao carregar igrejas. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCriarIgreja() {
    setErroForm('');
    setSucesso('');

    if (!novoNome.trim() || !novoSlug.trim()) {
      setErroForm('Preencha o nome e o identificador da igreja.');
      return;
    }

    const slugFormatado = novoSlug.trim().toLowerCase().replace(/\s+/g, '-');
    if (!/^[a-z0-9-]+$/.test(slugFormatado)) {
      setErroForm('O identificador deve ter apenas letras minúsculas, números e hífens.');
      return;
    }

    setCriando(true);
    try {
      const payload: CreateTenantPayload = { slug: slugFormatado, name: novoNome.trim() };
      const nova = await superAdminApi_.criarIgreja(payload);
      setIgrejas(prev => [...prev, nova].sort((a, b) => a.name.localeCompare(b.name)));
      setNovoNome('');
      setNovoSlug('');
      setModalAberto(false);
      // Exibe o modal com as credenciais iniciais do admin
      if (nova.adminEmail && nova.adminSenhaInicial) {
        setModalCredenciais({
          nome: nova.name,
          slug: nova.slug,
          email: nova.adminEmail,
          senha: nova.adminSenhaInicial,
        });
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || '';
      if (msg.includes('já em uso') || msg.includes('already')) {
        setErroForm('Esse identificador já está em uso. Escolha outro.');
      } else {
        setErroForm('Erro ao criar a igreja. Tente novamente.');
      }
    } finally {
      setCriando(false);
    }
  }

  async function handleToggleAtivo(ig: TenantItem) {
    const acao = ig.active ? 'inativar' : 'reativar';
    if (!confirm(`Deseja ${acao} a igreja "${ig.name}"?`)) return;
    setTogglingAtivo(ig.slug);
    try {
      const atualizada = await superAdminApi_.toggleAtivo(ig.slug);
      setIgrejas(prev => prev.map(i => i.slug === atualizada.slug ? atualizada : i));
    } catch {
      alert('Erro ao alterar status da igreja.');
    } finally {
      setTogglingAtivo(null);
    }
  }

  async function handleExcluir() {
    if (!modalExcluir) return;
    setErroExclusao('');
    if (!senhaExclusao.trim()) {
      setErroExclusao('Digite sua senha para confirmar.');
      return;
    }
    setExcluindo(true);
    try {
      await superAdminApi_.excluirIgreja(modalExcluir.slug, senhaExclusao);
      setIgrejas(prev => prev.filter(i => i.slug !== modalExcluir.slug));
      setModalExcluir(null);
      setSenhaExclusao('');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401) {
        setErroExclusao('Senha incorreta. Tente novamente.');
      } else {
        setErroExclusao('Erro ao excluir a igreja. Tente novamente.');
      }
    } finally {
      setExcluindo(false);
    }
  }

  async function handleAcessar(slug: string) {
    setAcessando(slug);
    try {
      const dados = await superAdminApi_.impersonar(slug);
      const params = new URLSearchParams({
        token:        dados.accessToken,
        refreshToken: dados.refreshToken,
        email:        dados.email,
        nome:         dados.nome,
        perfil:       dados.perfil,
        tenant:       dados.tenant,
      });
      // Abre a URL da igreja com o token na querystring
      window.open(`http://${slug}.localhost:5173/auth/impersonar?${params.toString()}`, '_blank');
    } catch {
      alert('Erro ao acessar a igreja. Verifique se ela está ativa e possui um admin cadastrado.');
    } finally {
      setAcessando(null);
    }
  }

  function handleLogout() {
    localStorage.removeItem('erp_super_admin_token');
    localStorage.removeItem('erp_super_admin_user');
    navigate('/super-admin/login', { replace: true });
  }

  // Gera slug automaticamente a partir do nome
  function handleNomeChange(valor: string) {
    setNovoNome(valor);
    setNovoSlug(
      valor.toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '') // remove acentos
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a' }}>

      {/* Header */}
      <header style={{
        background: '#1e293b', borderBottom: '1px solid #334155',
        padding: '0 32px', height: 56,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 18 }}>⛪</span>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9' }}>ERP Igrejas</span>
          <span style={{
            marginLeft: 6, background: '#312e81', color: '#a5b4fc',
            fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999,
          }}>
            Super Admin
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>{user.nome}</span>
          <button onClick={handleLogout} style={{
            padding: '5px 12px', background: '#ef4444', color: '#fff',
            border: 'none', borderRadius: 6, cursor: 'pointer',
            fontWeight: 600, fontSize: 13,
          }}>
            Sair
          </button>
        </div>
      </header>

      {/* Conteúdo */}
      <div style={{ padding: '32px', maxWidth: 900, margin: '0 auto' }}>

        {/* Título + botão */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#f1f5f9' }}>
              Igrejas cadastradas
            </h1>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
              {igrejas.length} {igrejas.length === 1 ? 'igreja' : 'igrejas'} no sistema
            </p>
          </div>
          <button
            onClick={() => { setModalAberto(true); setErroForm(''); setSucesso(''); }}
            style={{
              padding: '9px 18px', background: '#6366f1', color: '#fff',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              fontWeight: 700, fontSize: 14,
            }}
          >
            + Nova Igreja
          </button>
        </div>

        {/* Erro */}
        {erro && (
          <div style={{
            background: '#7f1d1d33', border: '1px solid #7f1d1d',
            color: '#f87171', padding: '12px 16px', borderRadius: 8, marginBottom: 16,
          }}>
            {erro}
          </div>
        )}

        {/* Lista de igrejas */}
        <div style={{
          background: '#1e293b', border: '1px solid #334155',
          borderRadius: 12, overflow: 'hidden',
        }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
              Carregando...
            </div>
          ) : igrejas.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
              Nenhuma igreja cadastrada ainda.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #334155' }}>
                  <th style={th}>Nome</th>
                  <th style={th}>Identificador</th>
                  <th style={th}>Schema no banco</th>
                  <th style={th}>Status</th>
                  <th style={th}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {igrejas.map((ig, i) => (
                  <tr
                    key={ig.id}
                    style={{ borderBottom: i < igrejas.length - 1 ? '1px solid #0f172a' : 'none' }}
                  >
                    <td style={td}>
                      <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{ig.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                        {ig.slug}.localhost:5173
                      </div>
                    </td>
                    <td style={td}>
                      <code style={{
                        background: '#0f172a', color: '#a5b4fc',
                        padding: '2px 8px', borderRadius: 4, fontSize: 12,
                      }}>
                        {ig.slug}
                      </code>
                    </td>
                    <td style={td}>
                      <code style={{
                        background: '#0f172a', color: '#6ee7b7',
                        padding: '2px 8px', borderRadius: 4, fontSize: 12,
                      }}>
                        {ig.schemaName}
                      </code>
                    </td>
                    <td style={td}>
                      <span style={{
                        padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                        background: ig.active ? '#14532d33' : '#1e293b',
                        color: ig.active ? '#4ade80' : '#64748b',
                      }}>
                        {ig.active ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td style={{ ...td, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'nowrap' }}>
                      <button
                        onClick={() => handleAcessar(ig.slug)}
                        disabled={acessando === ig.slug || !ig.active}
                        style={{
                          padding: '5px 12px', background: '#6366f1', color: '#fff',
                          border: 'none', borderRadius: 6, cursor: acessando === ig.slug ? 'wait' : 'pointer',
                          fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap',
                          opacity: !ig.active ? 0.4 : 1,
                        }}
                      >
                        {acessando === ig.slug ? '...' : 'Acessar'}
                      </button>
                      <button
                        onClick={() => handleToggleAtivo(ig)}
                        disabled={togglingAtivo === ig.slug}
                        style={{
                          padding: '5px 10px',
                          background: ig.active ? '#422006' : '#14532d33',
                          color: ig.active ? '#fb923c' : '#4ade80',
                          border: `1px solid ${ig.active ? '#9a3412' : '#166534'}`,
                          borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12,
                        }}
                      >
                        {ig.active ? 'Inativar' : 'Reativar'}
                      </button>
                      <button
                        onClick={() => { setModalExcluir(ig); setSenhaExclusao(''); setErroExclusao(''); }}
                        style={{
                          padding: '5px 10px', background: '#7f1d1d33', color: '#f87171',
                          border: '1px solid #7f1d1d', borderRadius: 6, cursor: 'pointer',
                          fontWeight: 600, fontSize: 12,
                        }}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

      {/* Modal Credenciais Iniciais */}
      {modalCredenciais && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#1e293b', borderRadius: 14, padding: '28px',
            width: '100%', maxWidth: 460, boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
            border: '1px solid #14532d',
          }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#4ade80' }}>
                Igreja criada com sucesso!
              </h2>
              <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: 13 }}>
                {modalCredenciais.nome}
              </p>
            </div>

            <div style={{
              background: '#0f172a', borderRadius: 10, padding: '18px 20px',
              marginBottom: 18, border: '1px solid #1e3a5f',
            }}>
              <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>
                🔑 Credenciais do Admin inicial — anote agora!
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <span style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>E-mail</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    <code style={{ color: '#a5b4fc', fontSize: 14 }}>{modalCredenciais.email}</code>
                    <button onClick={() => navigator.clipboard.writeText(modalCredenciais.email)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 12, padding: '2px 6px' }}
                      title="Copiar">📋</button>
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Senha</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    <code style={{ color: '#6ee7b7', fontSize: 14, fontWeight: 700 }}>{modalCredenciais.senha}</code>
                    <button onClick={() => navigator.clipboard.writeText(modalCredenciais.senha)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 12, padding: '2px 6px' }}
                      title="Copiar">📋</button>
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>URL de acesso</span>
                  <div style={{ marginTop: 2 }}>
                    <code style={{ color: '#818cf8', fontSize: 13 }}>
                      {modalCredenciais.slug}.localhost:5173
                    </code>
                  </div>
                </div>
              </div>
            </div>

            <p style={{ margin: '0 0 18px', fontSize: 12, color: '#f59e0b', background: '#451a0333', padding: '10px 14px', borderRadius: 8 }}>
              ⚠️ Esta senha não será exibida novamente. Repasse ao responsável da igreja para que ela seja trocada no primeiro acesso.
            </p>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={() => handleAcessar(modalCredenciais.slug).then(() => setModalCredenciais(null))}
                style={{
                  padding: '8px 16px', background: '#6366f1', color: '#fff',
                  border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13,
                }}
              >
                Acessar Agora
              </button>
              <button
                onClick={() => setModalCredenciais(null)}
                style={{
                  padding: '8px 20px', background: '#14532d', color: '#4ade80',
                  border: '1px solid #166534', borderRadius: 8, cursor: 'pointer',
                  fontWeight: 700, fontSize: 13,
                }}
              >
                Entendido ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Exclusão */}
      {modalExcluir && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#1e293b', borderRadius: 14, padding: '28px',
            width: '100%', maxWidth: 420, boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
            border: '1px solid #7f1d1d',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#f87171' }}>
                ⚠️ Excluir Igreja
              </h2>
              <button
                onClick={() => setModalExcluir(null)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: '0 0 8px', fontSize: 14, color: '#cbd5e1' }}>
              Você está prestes a excluir permanentemente a igreja:
            </p>
            <p style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>
              {modalExcluir.name}
            </p>
            <p style={{ margin: '0 0 20px', fontSize: 13, color: '#f87171', background: '#7f1d1d33', padding: '10px 14px', borderRadius: 8 }}>
              Esta ação é <strong>irreversível</strong>. Todos os dados, membros e usuários desta igreja serão apagados do banco de dados.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>
                Digite sua senha de Super Admin para confirmar:
              </label>
              <input
                type="password"
                value={senhaExclusao}
                onChange={e => setSenhaExclusao(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleExcluir()}
                placeholder="Sua senha"
                autoFocus
                style={{ ...modalInputStyle, borderColor: erroExclusao ? '#7f1d1d' : '#334155' }}
              />
            </div>

            {erroExclusao && (
              <p style={{
                margin: '0 0 14px', fontSize: 13, color: '#f87171',
                background: '#7f1d1d33', border: '1px solid #7f1d1d',
                borderRadius: 6, padding: '8px 12px',
              }}>
                {erroExclusao}
              </p>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setModalExcluir(null)}
                style={{
                  padding: '8px 16px', background: 'transparent', color: '#94a3b8',
                  border: '1px solid #334155', borderRadius: 8, cursor: 'pointer', fontSize: 13,
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleExcluir}
                disabled={excluindo}
                style={{
                  padding: '8px 20px', background: '#dc2626', color: '#fff',
                  border: 'none', borderRadius: 8, cursor: excluindo ? 'not-allowed' : 'pointer',
                  fontWeight: 700, fontSize: 13, opacity: excluindo ? 0.7 : 1,
                }}
              >
                {excluindo ? 'Excluindo...' : 'Excluir Permanentemente'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nova Igreja */}
      {modalAberto && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#1e293b', borderRadius: 14, padding: '28px 28px',
            width: '100%', maxWidth: 440, boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#f1f5f9' }}>
                Nova Igreja
              </h2>
              <button
                onClick={() => setModalAberto(false)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>
                  Nome da Igreja
                </label>
                <input
                  type="text"
                  value={novoNome}
                  onChange={e => handleNomeChange(e.target.value)}
                  placeholder="Ex: Igreja Batista de Canedo"
                  style={modalInputStyle}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>
                  Identificador (slug) — URL da igreja
                </label>
                <input
                  type="text"
                  value={novoSlug}
                  onChange={e => setNovoSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="ex: batista-canedo"
                  style={modalInputStyle}
                />
                {novoSlug && (
                  <span style={{ fontSize: 12, color: '#64748b' }}>
                    URL: <strong style={{ color: '#818cf8' }}>{novoSlug}.localhost:5173</strong>
                  </span>
                )}
              </div>

              {erroForm && (
                <p style={{
                  margin: 0, fontSize: 13, color: '#f87171',
                  background: '#7f1d1d33', border: '1px solid #7f1d1d',
                  borderRadius: 6, padding: '8px 12px',
                }}>
                  {erroForm}
                </p>
              )}

              {sucesso && (
                <p style={{
                  margin: 0, fontSize: 13, color: '#4ade80',
                  background: '#14532d33', border: '1px solid #14532d',
                  borderRadius: 6, padding: '8px 12px',
                }}>
                  ✅ {sucesso}
                </p>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                <button
                  onClick={() => setModalAberto(false)}
                  style={{
                    padding: '8px 16px', background: 'transparent', color: '#94a3b8',
                    border: '1px solid #334155', borderRadius: 8, cursor: 'pointer', fontSize: 13,
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCriarIgreja}
                  disabled={criando}
                  style={{
                    padding: '8px 20px', background: '#6366f1', color: '#fff',
                    border: 'none', borderRadius: 8, cursor: criando ? 'not-allowed' : 'pointer',
                    fontWeight: 700, fontSize: 13, opacity: criando ? 0.7 : 1,
                  }}
                >
                  {criando ? 'Criando...' : 'Criar Igreja'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────────────────

const th: React.CSSProperties = {
  textAlign: 'left', padding: '10px 16px',
  fontSize: 11, fontWeight: 600, color: '#64748b',
  textTransform: 'uppercase', letterSpacing: '0.05em',
  background: '#0f172a',
};

const td: React.CSSProperties = {
  padding: '12px 16px', fontSize: 13, color: '#cbd5e1',
  background: '#1e293b',
};

const modalInputStyle: React.CSSProperties = {
  padding: '9px 12px', background: '#0f172a',
  border: '1px solid #334155', borderRadius: 8,
  fontSize: 14, color: '#f1f5f9', outline: 'none',
};
