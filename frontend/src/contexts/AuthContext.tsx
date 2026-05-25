import { createContext, useContext, useState, type ReactNode } from 'react';
import api from '@/commom/api/axiosConfig';

// ── Tipos ──────────────────────────────────────────────────────────────────

export interface AuthUser {
  email: string;
  nome: string;
  perfil: string;
  tenant: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

// ── Storage ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'erp_auth';

function loadFromStorage(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, accessToken: null, refreshToken: null };
    return JSON.parse(raw) as AuthState;
  } catch {
    return { user: null, accessToken: null, refreshToken: null };
  }
}

function saveToStorage(state: AuthState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clearStorage() {
  localStorage.removeItem(STORAGE_KEY);
}

// ── Context ────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(loadFromStorage);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, senha: string) => {
    setIsLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, senha });

      const newState: AuthState = {
        user: {
          email: data.email,
          nome: data.nome,
          perfil: data.perfil,
          tenant: data.tenant,
        },
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      };

      setAuthState(newState);
      saveToStorage(newState);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setAuthState({ user: null, accessToken: null, refreshToken: null });
    clearStorage();
  };

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        isAuthenticated: !!authState.accessToken,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}

// Expõe tokens para o interceptor do axios (sem criar dependência circular)
export function getStoredTokens() {
  const state = loadFromStorage();
  return { accessToken: state.accessToken, refreshToken: state.refreshToken };
}

export function setStoredTokens(accessToken: string, refreshToken: string) {
  const state = loadFromStorage();
  saveToStorage({ ...state, accessToken, refreshToken });
}
