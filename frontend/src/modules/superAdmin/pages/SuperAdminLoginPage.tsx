import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { superAdminApi_ } from '../api/superAdmin.api';

export default function SuperAdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setLoading(true);
    try {
      const { token, user } = await superAdminApi_.login(email, senha);
      localStorage.setItem('erp_super_admin_token', token);
      localStorage.setItem('erp_super_admin_user', JSON.stringify(user));
      navigate('/super-admin', { replace: true });
    } catch {
      setErro('E-mail ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#0f172a',
    }}>
      <div style={{
        background: '#1e293b', borderRadius: 14, padding: '40px 36px',
        width: '100%', maxWidth: 400, boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 10, background: '#6366f1',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20,
          }}>
            ⛪
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9' }}>ERP Igrejas</div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>Painel Super Admin</div>
          </div>
        </div>

        <h1 style={{ margin: '0 0 24px', fontSize: 20, fontWeight: 700, color: '#f1f5f9' }}>
          Acesso restrito
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="admin@erpigrejas.com"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              required
              placeholder="••••••••"
              style={inputStyle}
            />
          </div>

          {erro && (
            <p style={{
              margin: 0, fontSize: 13, color: '#f87171',
              background: '#7f1d1d33', border: '1px solid #7f1d1d',
              borderRadius: 6, padding: '8px 12px',
            }}>
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 4, padding: '11px', background: '#6366f1', color: '#fff',
              border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 14,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '9px 12px',
  background: '#0f172a',
  border: '1px solid #334155',
  borderRadius: 8,
  fontSize: 14,
  color: '#f1f5f9',
  outline: 'none',
};
