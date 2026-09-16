import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { adminAuthApi, type AdminLoginPayload } from '@/api/admin/auth';
import { AUTH_EVENT, normalizeError, tokenStorage } from '@/api/client';
import type { AdminUser } from '@/types';

interface AdminAuthContextValue {
  admin: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: AdminLoginPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bootstrap = async () => {
    const token = tokenStorage.getAdminToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await adminAuthApi.getMe();
      setAdmin(res.data);
    } catch {
      tokenStorage.clearAdminToken();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    bootstrap();
    const onUnauthorized = () => {
      tokenStorage.clearAdminToken();
      setAdmin(null);
    };
    window.addEventListener(AUTH_EVENT.ADMIN_UNAUTHORIZED, onUnauthorized);
    return () => window.removeEventListener(AUTH_EVENT.ADMIN_UNAUTHORIZED, onUnauthorized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (payload: AdminLoginPayload) => {
    try {
      const res = await adminAuthApi.login(payload);
      tokenStorage.setAdminToken(res.data.token);
      setAdmin(res.data.admin);
    } catch (err) {
      throw normalizeError(err);
    }
  };

  const logout = async () => {
    try {
      await adminAuthApi.logout();
    } catch {
      // ignore - clear local state regardless
    }
    tokenStorage.clearAdminToken();
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, isAuthenticated: !!admin, isLoading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
