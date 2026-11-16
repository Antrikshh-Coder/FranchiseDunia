'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export type UserRole = 'investor' | 'franchise_brand' | 'business_seller' | 'entrepreneur' | 'event_organizer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  phone?: string;
  avatar?: string;
  verificationStatus?: string;
  profile?: {
    bio?: string;
    companyName?: string;
    city?: string;
    state?: string;
    investorBudgetMin?: number;
    investorBudgetMax?: number;
    preferredIndustries?: string[];
    preferredLocations?: string[];
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: any) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: any) => Promise<boolean>;
  hasRole: (role: UserRole) => boolean;
  savedIds: string[];
  toggleSave: (listingId: string, listingType: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>(['frn_001', 'frn_002', 'bus_001']);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('fd_token');
        if (storedToken) {
          setToken(storedToken);
          const res = await api.getMe();
          if (res?.success && res?.user) {
            setUser({
              id: res.user._id || res.user.id,
              name: res.user.name,
              email: res.user.email,
              roles: res.user.roles,
              phone: res.user.phone,
              avatar: res.user.avatar,
              verificationStatus: res.user.verificationStatus,
              profile: res.user.profile,
            });
          }
        }
      } catch (err) {
        console.warn('Session verification check:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.login({ email, password });
      if (res.success && res.user) {
        setUser({
          id: res.user.id || res.user._id,
          name: res.user.name,
          email: res.user.email,
          roles: res.user.roles,
          phone: res.user.phone,
          verificationStatus: res.user.verificationStatus,
          profile: res.user.profile,
        });
        if (res.token) {
          setToken(res.token);
          localStorage.setItem('fd_token', res.token);
        }
        return { success: true, message: res.message };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Invalid credentials' };
    }
  };

  const register = async (data: any) => {
    try {
      const res = await api.register(data);
      if (res.success && res.user) {
        setUser({
          id: res.user.id || res.user._id,
          name: res.user.name,
          email: res.user.email,
          roles: res.user.roles,
          phone: res.user.phone,
          profile: res.user.profile,
        });
        if (res.token) {
          setToken(res.token);
          localStorage.setItem('fd_token', res.token);
        }
        return { success: true, message: res.message };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      // ignore
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('fd_token');
    }
  };

  const updateProfile = async (data: any) => {
    try {
      const res = await api.updateProfile(data);
      if (res.success && res.user) {
        setUser((prev) => (prev ? { ...prev, ...res.user } : prev));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const hasRole = (role: UserRole) => {
    if (!user) return false;
    return user.roles.includes(role) || user.roles.includes('admin');
  };

  const toggleSave = async (listingId: string, listingType: string) => {
    try {
      const res = await api.toggleSaveListing(listingId, listingType);
      if (res.success) {
        if (res.saved) {
          setSavedIds((prev) => [...prev, listingId]);
        } else {
          setSavedIds((prev) => prev.filter((id) => id !== listingId));
        }
        return true;
      }
      return false;
    } catch (err: any) {
      // optimistic toggle fallback
      setSavedIds((prev) =>
        prev.includes(listingId) ? prev.filter((id) => id !== listingId) : [...prev, listingId]
      );
      return true;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        hasRole,
        savedIds,
        toggleSave,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

