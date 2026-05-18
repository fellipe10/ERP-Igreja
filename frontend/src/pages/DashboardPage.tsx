import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Dashboard</h1>
        <button
          onClick={logout}
          style={{
            padding: '0.5rem 1rem',
            background: '#ef4444',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Sair
        </button>
      </div>

      <div style={{
        background: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1.25rem 1.5rem',
        maxWidth: '400px',
      }}>
        <p style={{ margin: '0 0 0.5rem', color: '#6b7280', fontSize: '0.85rem' }}>Logado como</p>
        <p style={{ margin: '0 0 0.25rem', fontWeight: 700 }}>{user?.nome}</p>
        <p style={{ margin: '0 0 0.25rem', color: '#374151' }}>{user?.email}</p>
        <p style={{ margin: 0, color: '#6b7280', fontSize: '0.85rem' }}>
          Perfil: <strong>{user?.perfil}</strong> · Tenant: <strong>{user?.tenant}</strong>
        </p>
      </div>

      <p style={{ marginTop: '2rem', color: '#9ca3af', fontSize: '0.875rem' }}>
        🚧 Módulos do sistema serão implementados nas próximas etapas.
      </p>
    </div>
  );
}
