import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { pode } from '@/commom/permissoes';

interface PerfilRouteProps {
  feature: string;
  children: React.ReactNode;
}

/**
 * Protege uma rota por perfil.
 * Se o usuário não tiver a permissão exigida, redireciona para o Dashboard.
 * Use assim no App.tsx:
 *   <Route path="/membros" element={<PerfilRoute feature="nav_membros"><MembroListPage /></PerfilRoute>} />
 */
export default function PerfilRoute({ feature, children }: PerfilRouteProps) {
  const { user } = useAuth();

  if (!pode(user?.perfil, feature)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
