import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import AppLayout from '@/components/AppLayout';
import LoginPage from '@/pages/auth/LoginPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import MembroListPage from '@/modules/membros/pages/MembroListPage';
import MembroFormPage from '@/modules/membros/pages/MembroFormPage';
import MembroDetalhePage from '@/modules/membros/pages/MembroDetalhePage';
import UsuarioListPage from '@/modules/usuarios/pages/UsuarioListPage';
import SuperAdminLoginPage from '@/modules/superAdmin/pages/SuperAdminLoginPage';
import SuperAdminDashboardPage from '@/modules/superAdmin/pages/SuperAdminDashboardPage';
import ImpersonatePage from '@/pages/auth/ImpersonatePage';
import PerfilRoute from '@/components/PerfilRoute';
import FinanceiroDashboardPage from '@/modules/financeiro/pages/FinanceiroDashboardPage';
import LancamentoListPage from '@/modules/financeiro/pages/LancamentoListPage';
import LancamentoFormPage from '@/modules/financeiro/pages/LancamentoFormPage';
import RelatorioMensalPage from '@/modules/financeiro/pages/RelatorioMensalPage';
import CategoriaPage from '@/modules/financeiro/pages/CategoriaPage';
import CentroCustoPage from '@/modules/financeiro/pages/CentroCustoPage';
import PeriodoFinanceiroPage from '@/modules/financeiro/pages/PeriodoFinanceiroPage';
import LancamentoRecorrentePage from '@/modules/financeiro/pages/LancamentoRecorrentePage';
import OrcamentoPage from '@/modules/financeiro/pages/OrcamentoPage';
import RelatorioAnualPage from '@/modules/financeiro/pages/RelatorioAnualPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<RegisterPage />} />
          <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
          <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

          {/* Rotas protegidas — com header compartilhado */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />

              {/* Módulo de Membros — apenas ADMIN, PASTOR, SECRETARIA */}
              <Route path="/membros" element={
                <PerfilRoute feature="nav_membros"><MembroListPage /></PerfilRoute>
              } />
              <Route path="/membros/novo" element={
                <PerfilRoute feature="nav_membros"><MembroFormPage /></PerfilRoute>
              } />
              <Route path="/membros/:id" element={
                <PerfilRoute feature="nav_membros"><MembroDetalhePage /></PerfilRoute>
              } />
              <Route path="/membros/:id/editar" element={
                <PerfilRoute feature="nav_membros"><MembroFormPage /></PerfilRoute>
              } />

              {/* Módulo Financeiro — ADMIN, PASTOR, TESOUREIRO */}
              <Route path="/financeiro" element={
                <PerfilRoute feature="nav_financeiro"><FinanceiroDashboardPage /></PerfilRoute>
              } />
              <Route path="/financeiro/lancamentos" element={
                <PerfilRoute feature="nav_financeiro"><LancamentoListPage /></PerfilRoute>
              } />
              <Route path="/financeiro/novo" element={
                <PerfilRoute feature="nav_financeiro"><LancamentoFormPage /></PerfilRoute>
              } />
              <Route path="/financeiro/:id/editar" element={
                <PerfilRoute feature="nav_financeiro"><LancamentoFormPage /></PerfilRoute>
              } />
              <Route path="/financeiro/relatorio" element={
                <PerfilRoute feature="nav_financeiro"><RelatorioMensalPage /></PerfilRoute>
              } />
              <Route path="/financeiro/categorias" element={
                <PerfilRoute feature="nav_financeiro"><CategoriaPage /></PerfilRoute>
              } />
              <Route path="/financeiro/centros-custo" element={
                <PerfilRoute feature="nav_financeiro"><CentroCustoPage /></PerfilRoute>
              } />
              <Route path="/financeiro/periodos" element={
                <PerfilRoute feature="nav_financeiro"><PeriodoFinanceiroPage /></PerfilRoute>
              } />
              <Route path="/financeiro/recorrentes" element={
                <PerfilRoute feature="nav_financeiro"><LancamentoRecorrentePage /></PerfilRoute>
              } />
              <Route path="/financeiro/orcamento" element={
                <PerfilRoute feature="nav_financeiro"><OrcamentoPage /></PerfilRoute>
              } />
              <Route path="/financeiro/relatorio/anual" element={
                <PerfilRoute feature="nav_financeiro"><RelatorioAnualPage /></PerfilRoute>
              } />

              {/* Usuários — apenas ADMIN */}
              <Route path="/usuarios" element={
                <PerfilRoute feature="nav_usuarios"><UsuarioListPage /></PerfilRoute>
              } />
            </Route>
          </Route>

          {/* Painel Super Admin */}
          <Route path="/super-admin/login" element={<SuperAdminLoginPage />} />
          <Route path="/super-admin" element={<SuperAdminDashboardPage />} />

          {/* Impersonação — recebe token e loga automaticamente */}
          <Route path="/auth/impersonar" element={<ImpersonatePage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
