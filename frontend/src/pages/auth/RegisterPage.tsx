import { useState, type FormEvent } from 'react';
import api from '@/commom/api/axiosConfig';
import styles from './AuthPage.module.css';

export default function RegisterPage() {

  const [nome, setNome]   = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirma, setConfirma] = useState('');
  const [erro, setErro]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');

    if (senha.length < 6) {
      setErro('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (senha !== confirma) {
      setErro('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      // Chama o endpoint público de cadastro diretamente
      const { data } = await api.post('/auth/register', { nome, email, senha });

      // Salva no localStorage igual ao login normal
      const authState = {
        user: {
          email: data.email,
          nome: data.nome,
          perfil: data.perfil,
          tenant: data.tenant,
        },
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      };
      localStorage.setItem('erp_auth', JSON.stringify(authState));

      // Recarrega para o AuthContext pegar o novo estado
      window.location.replace('/');
    } catch (err: any) {
      const msg = err?.response?.data?.message || '';
      if (msg.includes('e-mail') || err?.response?.status === 409) {
        setErro('Já existe uma conta com este e-mail.');
      } else {
        setErro('Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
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

        <h1 className={styles.title}>Criar conta</h1>
        <p className={styles.subtitle}>
          Cadastre-se para acessar o sistema da sua igreja.
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="nome">Nome completo</label>
            <input
              id="nome"
              type="text"
              autoComplete="name"
              required
              value={nome}
              onChange={e => setNome(e.target.value)}
              placeholder="Seu nome completo"
            />
          </div>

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
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete="new-password"
              required
              value={senha}
              onChange={e => setSenha(e.target.value)}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="confirma">Confirmar senha</label>
            <input
              id="confirma"
              type="password"
              autoComplete="new-password"
              required
              value={confirma}
              onChange={e => setConfirma(e.target.value)}
              placeholder="Repita a senha"
            />
          </div>

          {erro && <p className={styles.error}>{erro}</p>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <a href="/login" className={styles.backLink}>
          ← Voltar para o login
        </a>
      </div>
    </div>
  );
}
