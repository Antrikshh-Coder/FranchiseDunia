'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { apiFetch } from '@/lib/api';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  headline?: string;
  country?: string;
  bio?: string;
  roles: string[];
  emailVerified: boolean;
}

export interface AuthOrganization {
  _id: string;
  name: string;
  slug: string;
  entityType: string;
  verificationStatus: string;
  logoUrl?: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  organizations: AuthOrganization[];
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    email: string;
    password: string;
    fullName: string;
    country?: string;
    headline?: string;
    businessRoles: string[];
    acceptedTerms: true;
  }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organizations, setOrganizations] = useState<AuthOrganization[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch<{ user: AuthUser; organizations: AuthOrganization[] }>(
        '/auth/me'
      );
      setUser(res.data.user);
      setOrganizations(res.data.organizations || []);
    } catch {
      setUser(null);
      setOrganizations([]);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const res = await apiFetch<{ accessToken: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(res.data.accessToken);
    setUser(res.data.user);
    await refreshUser();
    return res.data.user;
  };

  const register = async (payload: {
    email: string;
    password: string;
    fullName: string;
    country?: string;
    headline?: string;
    businessRoles: string[];
    acceptedTerms: true;
  }): Promise<AuthUser> => {
    const res = await apiFetch<{ accessToken: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(res.data.accessToken);
    setUser(res.data.user);
    await refreshUser();
    return res.data.user;
  };

  const logout = async (): Promise<void> => {
    // The login cookie can only be ended by the server, so stay signed in here if this fails.
    await apiFetch('/auth/logout', { method: 'POST' });
    setUser(null);
    setOrganizations([]);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, organizations, token, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
