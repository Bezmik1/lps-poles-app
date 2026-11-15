import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, LoginCredentials, RegisterCredentials } from './types';
import { authApi, tokenStorage } from './api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (creds: LoginCredentials) => Promise<void>;
  register: (creds: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // При загрузке страницы проверяем, есть ли валидный токен
  useEffect(() => {
    const initAuth = async () => {
      if (tokenStorage.getAccess()) {
        try {
          const userData = await authApi.getMe();
          setUser(userData);
        } catch (error) {
          console.error('Сессия истекла');
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (creds: LoginCredentials) => {
    const data = await authApi.login(creds);
    tokenStorage.setTokens(data.access_token, data.refresh_token);
    const userData = await authApi.getMe();
    setUser(userData);
  };

  const register = async (creds: RegisterCredentials) => {
    const data = await authApi.register(creds);
    tokenStorage.setTokens(data.access_token, data.refresh_token);
    const userData = await authApi.getMe();
    setUser(userData);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};