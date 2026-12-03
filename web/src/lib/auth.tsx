import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';
import type { Me } from './models';

type AuthState = {
  user: Me | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Session-cookie auth against /api/auth (demo accounts are seeded by the API). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setUser(await api<Me>('/auth/me'));
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onUnauthorized = () => setUser(null);
    window.addEventListener('aksa:unauthorized', onUnauthorized);
    return () => window.removeEventListener('aksa:unauthorized', onUnauthorized);
  }, [refresh]);

  const value: AuthState = {
    user,
    ready,
    refresh,
    login: async (email, password) => {
      setUser(await api<Me>('/auth/login', { method: 'POST', json: { email, password } }));
    },
    logout: async () => {
      await api('/auth/logout', { method: 'POST' }).catch(() => {});
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
