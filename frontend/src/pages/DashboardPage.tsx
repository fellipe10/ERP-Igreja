import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { pode } from '@/commom/permissoes';

const modulos = [
  {
    titulo: 'Membros',
    descricao: 'Cadastro, vínculos familiares e histórico espiritual',
    icone: '👥',
    rota: '/membros',
    cor: '#4338ca',
    disponivel: true,
    feature: 'mod_membros',
  },
  {
    titulo: 'Financeiro',
    descricao: 'Dízimos, ofertas, contas e fluxo de caixa',
    icone: '💰',
    rota: '/financeiro',
    cor: '#16a34a',
    disponivel: true,
    feature: 'mod_financeiro',
  },
  {
    titulo: 'Células e Grupos',
    descricao: 'Grupos, líderes, frequência e agenda',
    icone: '🏘️',
    rota: '/celulas',
    cor: '#d97706',
    disponivel: false,
    feature: 'mod_celulas',
  },
  {
    titulo: 'Comunicação',
    descricao: 'E-mail, WhatsApp e avisos automáticos',
    icone: '📣',
    rota: '/comunicacao',
    cor: '#0891b2',
    disponivel: false,
    feature: 'mod_comunicacao',
  },
  {
    titulo: 'Estoque',
    descricao: 'Patrimônio, compras e controle de itens',
    icone: '📦',
    rota: '/estoque',
    cor: '#7c3aed',
    disponivel: false,
    feature: 'mod_estoque',
  },
  {
    titulo: 'RH',
    descricao: 'Colaboradores, ponto e folha de pagamento',
    icone: '🪪',
    rota: '/rh',
    cor: '#be185d',
    disponivel: false,
    feature: 'mod_rh',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const modulosVisiveis = modulos.filter(m => pode(user?.perfil, m.feature));
  const semAcesso = modulosVisiveis.length === 0;

  return (
    <div style={{ padding: '32px', maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700, color: '#111827' }}>
        Bem-vindo, {user?.nome?.split(' ')[0]}!
      </h1>
      <p style={{ margin: '0 0 32px', color: '#6b7280', fontSize: 14 }}>
        O que vamos gerenciar hoje?
      </p>

      {/* Mensagem para membros sem acesso a módulos */}
      {semAcesso && (
        <div style={{
          background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
          padding: '40px 32px', textAlign: 'center', color: '#6b7280',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⛪</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#111827', marginBottom: 8 }}>
            Bem-vindo à sua igreja!
          </div>
          <div style={{ fontSize: 14 }}>
            Seu perfil de <strong>{user?.perfil}</strong> ainda não tem módulos liberados.<br />
            Fale com um administrador para obter acesso.
          </div>
        </div>
      )}

      {/* Grid de módulos */}
      {!semAcesso && (
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 20,
      }}>
        {modulosVisiveis.map(m => (
          <div
            key={m.titulo}
            onClick={() => m.disponivel && navigate(m.rota)}
            style={{
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: 12,
              padding: 24,
              cursor: m.disponivel ? 'pointer' : 'default',
              opacity: m.disponivel ? 1 : 0.5,
              transition: 'box-shadow 0.15s',
              position: 'relative',
            }}
            onMouseEnter={e => {
              if (m.disponivel) (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
            }}
          >
            {!m.disponivel && (
              <span style={{
                position: 'absolute', top: 14, right: 14,
                background: '#f3f4f6', color: '#9ca3af',
                fontSize: 10, fontWeight: 700, padding: '2px 8px',
                borderRadius: 999, textTransform: 'uppercase',
              }}>
                Em breve
              </span>
            )}
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: m.cor + '15',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, marginBottom: 14,
            }}>
              {m.icone}
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 6 }}>
              {m.titulo}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>
              {m.descricao}
            </div>
            {m.disponivel && (
              <div style={{ marginTop: 16, fontSize: 13, fontWeight: 600, color: m.cor }}>
                Acessar →
              </div>
            )}
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
