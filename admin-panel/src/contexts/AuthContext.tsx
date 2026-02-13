import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { endpoints } from '../lib/api';

interface Admin {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

interface AuthContextType {
  admin: Admin | null;
  loading: boolean;
  login: (credentials: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const response = await endpoints.auth.getMe();
      if (response.data.role !== 'admin') {
        throw new Error('Not an admin');
      }
      setAdmin(response.data);
    } catch (error) {
      localStorage.removeItem('admin_token');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials: any) => {
    const response = await endpoints.auth.login(credentials);
    if (response.data.user.role !== 'admin') {
      throw new Error('Access denied: Admin privileges required');
    }
    localStorage.setItem('admin_token', response.data.token);
    setAdmin(response.data.user);
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
