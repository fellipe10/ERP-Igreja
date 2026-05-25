import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const STORAGE_KEY = 'erp_auth';

/**
 * Página intermediária que captura o token de impersonação da URL,
 * salva no localStorage (igual ao login normal) e redireciona para o dashboard.
 *
 * URL esperada: /auth/impersonar?token=xxx&refreshToken=xxx&email=xxx&nome=xxx&perfil=xxx&tenant=xxx
 */
export default function ImpersonatePage() {
  const [params] = useSearchParams();

  useEffect(() => {
    const accessToken  = params.get('token');
    const refreshToken = params.get('refreshToken');
    const email        = params.get('email');
    const nome         = params.get('nome');
    const perfil       = params.get('perfil');
    const tenant       = params.get('tenant');

    if (!accessToken || !email) {
      window.location.replace('/login');
      return;
    }

    // Salva no mesmo formato que o AuthContext usa
    const authState = {
      user: { email, nome: nome ?? email, perfil: perfil ?? 'ADMIN', tenant: tenant ?? '' },
      accessToken,
      refreshToken: refreshToken ?? '',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authState));

    // Força reload completo para o AuthContext reler o localStorage com o novo token
    window.location.replace('/');
  }, []);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#f3f4f6',
    }}>
      <p style={{ color: '#6b7280', fontSize: 15 }}>Entrando na igreja...</p>
    </div>
  );
}
