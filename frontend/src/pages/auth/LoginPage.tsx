import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import styles from './AuthPage.module.css';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro]   = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');

    try {
      await login(email, senha);
      navigate('/', { replace: true });
    } catch {
      setErro('E-mail ou senha incorretos.');
    }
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

        <h1 className={styles.title}>Entrar na conta</h1>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="senha">
              Senha
              <Link to="/esqueci-senha" className={styles.forgotLink} tabIndex={-1}>
                Esqueceu a senha?
              </Link>
            </label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              required
              value={senha}
              onChange={e => setSenha(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {erro && <p className={styles.error}>{erro}</p>}

          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: '#6b7280' }}>
          Ainda não tem conta?{' '}
          <Link to="/cadastro" style={{ color: '#4F46E5', fontWeight: 600, textDecoration: 'none' }}>
            Cadastrar-me
          </Link>
        </p>
      </div>
    </div>
);
}
