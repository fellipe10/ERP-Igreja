import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '@/commom/api/axiosConfig';
import styles from './AuthPage.module.css';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');

    try {
      await api.post('/auth/forgot-password', { email });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.successIcon}>✉️</div>
          <h1 className={styles.title}>Verifique seu e-mail</h1>
          <p className={styles.subtitle}>
            Se esse endereço estiver cadastrado, você receberá um link para redefinir sua senha.
          </p>
          <Link to="/login" className={styles.backLink}>
            ← Voltar para o login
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

        <h1 className={styles.title}>Recuperar senha</h1>
        <p className={styles.subtitle}>
          Informe seu e-mail e enviaremos um link de redefinição.
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
            />
          </div>

          {status === 'error' && (
            <p className={styles.error}>Erro ao enviar. Tente novamente.</p>
          )}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Enviando…' : 'Enviar link'}
          </button>
        </form>

        <Link to="/login" className={styles.backLink}>
          ← Voltar para o login
        </Link>
      </div>
    </div>
);
}
