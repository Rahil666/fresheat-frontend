import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { endpoints } from '../lib/api';

interface User {
  id: string;
  email: string;
  full_name?: string;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: any }>;
  register: (email: string, password: string, full_name: string) => Promise<{ error: any }>;
  signOut: () => void;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: 'signin' | 'signup';
  setAuthModalMode: (mode: 'signin' | 'signup') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await endpoints.auth.me();
      setUser(response.data);
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await endpoints.auth.login({ email, password });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      setUser(user);
      return { error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      return { error: message };
    }
  };

  const register = async (email: string, password: string, full_name: string) => {
    try {
      const response = await endpoints.auth.register({ email, password, full_name });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      setUser(user);
      return { error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      return { error: message };
    }
  };

  const signOut = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    signOut,
    isAuthenticated: !!user,
    isAuthModalOpen,
    setAuthModalOpen: setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode: setAuthModalMode,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
