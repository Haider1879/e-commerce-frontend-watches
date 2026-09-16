import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '@/api/auth';
import { AUTH_EVENT, normalizeError, tokenStorage } from '@/api/client';
import type { LoginPayload, RegisterPayload, User } from '@/types';

interface AuthContextValue {
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'> | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  fullUser: User | null;
  setFullUser: (u: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContextValue['user']>(null);
  const [fullUser, setFullUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bootstrap = async () => {
    const token = tokenStorage.getCustomerToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await authApi.getMe();
      setFullUser(res.data);
      setUser({ id: res.data.id, firstName: res.data.firstName, lastName: res.data.lastName, email: res.data.email });
    } catch {
      tokenStorage.clearCustomerToken();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    bootstrap();
    const onUnauthorized = () => {
      tokenStorage.clearCustomerToken();
      setUser(null);
      setFullUser(null);
    };
    window.addEventListener(AUTH_EVENT.CUSTOMER_UNAUTHORIZED, onUnauthorized);
    return () => window.removeEventListener(AUTH_EVENT.CUSTOMER_UNAUTHORIZED, onUnauthorized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (payload: LoginPayload) => {
    try {
      const res = await authApi.login(payload);
      tokenStorage.setCustomerToken(res.data.token);
      setUser(res.data.user);
      await bootstrap();
    } catch (err) {
      throw normalizeError(err);
    }
  };

  const register = async (payload: RegisterPayload) => {
    try {
      const res = await authApi.register(payload);
      tokenStorage.setCustomerToken(res.data.token);
      setUser(res.data.user);
      await bootstrap();
    } catch (err) {
      throw normalizeError(err);
    }
  };

  const logout = () => {
    tokenStorage.clearCustomerToken();
    setUser(null);
    setFullUser(null);
  };

  const refreshMe = async () => {
    const res = await authApi.getMe();
    setFullUser(res.data);
    setUser({ id: res.data.id, firstName: res.data.firstName, lastName: res.data.lastName, email: res.data.email });
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, refreshMe, fullUser, setFullUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
