import { useState, useEffect, createContext, useContext } from 'react';
import api from '../services/api';

interface AuthContextType {
  isAuthenticated: boolean;
  user: { id: string; nome: string; email: string; tipo: string } | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('admin_user');
    return saved ? JSON.parse(saved) : null;
  });

  const isAuthenticated = !!user && !!localStorage.getItem('admin_token');

  const login = async (email: string, senha: string) => {
    const response = await api.post('/auth/login', { email, senha });
    const { token, refreshToken, user: userData } = response.data;

    if (userData.tipo !== 'admin') {
      throw new Error('Acesso negado: apenas administradores');
    }

    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_refresh', refreshToken);
    localStorage.setItem('admin_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_refresh');
    localStorage.removeItem('admin_user');
    setUser(null);
  };

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && localStorage.getItem('admin_refresh')) {
          try {
            const res = await api.post('/auth/refresh', {
              refreshToken: localStorage.getItem('admin_refresh'),
            });
            localStorage.setItem('admin_token', res.data.token);
            error.config.headers.Authorization = `Bearer ${res.data.token}`;
            return api(error.config);
          } catch {
            logout();
          }
        }
        return Promise.reject(error);
      }
    );
    return () => api.interceptors.response.eject(interceptor);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
