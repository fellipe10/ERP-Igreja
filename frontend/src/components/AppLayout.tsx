import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { pode } from '@/commom/permissoes';
import api from '@/commom/api/axiosConfig';

const NAV_LINKS = [
  { label: 'Dashboard',  rota: '/',           feature: null },
  { label: 'Membros',    rota: '/membros',     feature: 'nav_membros' },
  { label: 'Financeiro', rota: '/financeiro',  feature: 'nav_financeiro' },
  { label: 'Usuários',   rota: '/usuarios',    feature: 'nav_usuarios' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ── Modal de troca de senha ──────────────────────────────────────────────
  const [modalSenha, setModalSenha] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [sucessoSenha, setSucessoSenha] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  function abrirModalSenha() {
    setSenhaAtual('');
    setNovaSenha('');
    setConfirmarSenha('');
    setErroSenha('');
    setSucessoSenha(false);
    setModalSenha(true);
  }

  async function handleTrocarSenha(e: React.FormEvent) {
    e.preventDefault();
    setErroSenha('');

    if (novaSenha !== confirmarSenha) {
      setErroSenha('A nova senha e a confirmação não coincidem.');
      return;
    }
    if (novaSenha.length < 6) {
      setErroSenha('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setSalvandoSenha(true);
    try {
      await api.put('/usuarios/minha-senha', { senhaAtual, novaSenha });
      setSucessoSenha(true);
      setTimeout(() => setModalSenha(false), 1500);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data || 'Erro ao trocar senha.';
      setErroSenha(typeof msg === 'string' ? msg : 'Senha atual incorreta.');
    } finally {
      setSalvandoSenha(false);
    }
  }
  // ─────────────────────────────────────────────────────────────────────────

  function isAtivo(rota: string) {
    if (rota === '/') return location.pathname === '/';
    return location.pathname.startsWith(rota);
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header style={{
        background: '#fff',
        borderBottom: '1px solid #e5e7eb',
        padding: '0 32px',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        gap: 16,
      }}>
        {/* Logo + tenant */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <span
            style={{ fontSize: 20, cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            ⛪
          </span>
          <span
            style={{ fontWeight: 700, fontSize: 15, color: '#111827', cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            ERP Igrejas
          </span>
          <span style={{
            marginLeft: 4,
            background: '#ede9fe',
            color: '#4338ca',
            fontSize: 11,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 999,
          }}>
            {user?.tenant}
          </span>
        </div>

        {/* Navegação */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1, paddingLeft: 24 }}>
          {NAV_LINKS.filter(link => link.feature === null || pode(user?.perfil, link.feature)).map(link => (
            <button
              key={link.rota}
              onClick={() => navigate(link.rota)}
              style={{
                background: isAtivo(link.rota) ? '#ede9fe' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: isAtivo(link.rota) ? 600 : 400,
                color: isAtivo(link.rota) ? '#4338ca' : '#6b7280',
              } as React.CSSProperties}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Usuário + ações */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: '#6b7280' }}>
            {user?.nome} · <strong>{user?.perfil}</strong>
          </span>
          <button
            onClick={abrirModalSenha}
            title="Alterar minha senha"
            style={{
              padding: '5px 12px',
              background: 'none',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            🔑 Senha
          </button>
          <button
            onClick={logout}
            style={{
              padding: '5px 12px',
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Sair
          </button>
        </div>
      </header>

      {/* ── Conteúdo ──────────────────────────────────────────────────────── */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* ── Modal: Alterar Senha ──────────────────────────────────────────── */}
      {modalSenha && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 12,
            padding: 32,
            width: '100%',
            maxWidth: 400,
            boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          }}>
            <h2 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 700, color: '#111827' }}>
              Alterar senha
            </h2>

            {sucessoSenha ? (
              <p style={{ color: '#16a34a', fontWeight: 600, textAlign: 'center', padding: '16px 0' }}>
                ✅ Senha alterada com sucesso!
              </p>
            ) : (
              <form onSubmit={handleTrocarSenha} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#374151' }}>
                    Senha atual
                  </label>
                  <input
                    type="password"
                    value={senhaAtual}
                    onChange={e => setSenhaAtual(e.target.value)}
                    required
                    style={{
                      width: '100%', boxSizing: 'border-box',
                      padding: '8px 12px', borderRadius: 6,
                      border: '1px solid #d1d5db', fontSize: 14,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#374151' }}>
                    Nova senha
                  </label>
                  <input
                    type="password"
                    value={novaSenha}
                    onChange={e => setNovaSenha(e.target.value)}
                    required
                    style={{
                      width: '100%', boxSizing: 'border-box',
                      padding: '8px 12px', borderRadius: 6,
                      border: '1px solid #d1d5db', fontSize: 14,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#374151' }}>
                    Confirmar nova senha
                  </label>
                  <input
                    type="password"
                    value={confirmarSenha}
                    onChange={e => setConfirmarSenha(e.target.value)}
                    required
                    style={{
                      width: '100%', boxSizing: 'border-box',
                      padding: '8px 12px', borderRadius: 6,
                      border: '1px solid #d1d5db', fontSize: 14,
                    }}
                  />
                </div>

                {erroSenha && (
                  <p style={{ color: '#dc2626', fontSize: 13, margin: 0 }}>{erroSenha}</p>
                )}

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => setModalSenha(false)}
                    disabled={salvandoSenha}
                    style={{
                      padding: '8px 18px', borderRadius: 6,
                      border: '1px solid #d1d5db', background: '#fff',
                      cursor: 'pointer', fontSize: 14, color: '#374151',
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={salvandoSenha}
                    style={{
                      padding: '8px 18px', borderRadius: 6,
                      background: '#4338ca', color: '#fff',
                      border: 'none', cursor: 'pointer',
                      fontWeight: 600, fontSize: 14,
                      opacity: salvandoSenha ? 0.7 : 1,
                    }}
                  >
                    {salvandoSenha ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
