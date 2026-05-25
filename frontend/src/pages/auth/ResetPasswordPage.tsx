import { useState, type FormEvent } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '@/commom/api/axiosConfig';
import styles from './AuthPage.module.css';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [erro, setErro] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');

    if (novaSenha !== confirmar) {
      setErro('As senhas não coincidem.');
      return;
    }
    if (novaSenha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setStatus('loading');

    try {
      await api.post('/auth/reset-password', { token, novaSenha });
      setStatus('success');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data;
      setErro(typeof msg === 'string' ? msg : 'Link inválido ou expirado. Solicite um novo.');
      setStatus('error');
    }
  }

  if (!token) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.successIcon}>⚠️</div>
          <h1 className={styles.title}>Link inválido</h1>
          <p className={styles.subtitle}>
            Este link de redefinição é inválido. Solicite um novo.
          </p>
          <Link to="/esqueci-senha" className={styles.backLink}>
            Solicitar novo link
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.successIcon}>✅</div>
          <h1 className={styles.title}>Senha redefinida!</h1>
          <p className={styles.subtitle}>
            Sua senha foi alterada com sucesso. Você será redirecionado para o login em instantes.
          </p>
          <Link to="/login" className={styles.backLink}>
            Ir para o login agora
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect width="40" height="40" rx="10" fill="#4F46E5" />
            <path d="M20 8L8 16v16h8v-8h8v8h8V16L20 8z" fill="white" />
          </svg>
          <span>ERP Igrejas</span>
        </div>

        <h1 className={styles.title}>Criar nova senha</h1>
        <p className={styles.subtitle}>
          Escolha uma senha segura com pelo menos 6 caracteres.
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="novaSenha">Nova senha</label>
            <input
              id="novaSenha"
              type="password"
              autoComplete="new-password"
              required
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmar">Confirmar nova senha</label>
            <input
              id="confirmar"
              type="password"
              autoComplete="new-password"
              required
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {erro && <p className={styles.error}>{erro}</p>}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Salvando…' : 'Salvar nova senha'}
          </button>
        </form>

        <Link to="/login" className={styles.backLink}>
          ← Voltar para o login
        </Link>
      </div>
    </div>
);
}
