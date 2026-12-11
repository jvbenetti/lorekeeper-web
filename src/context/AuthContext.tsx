'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { ApiError, lorekeeperApi, TOKEN_STORAGE_KEY } from '@/lib/api';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from '@/types/api';

interface AuthContextType {
  token: string | null;
  user: UserResponse | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (payload: RegisterRequest) => Promise<AuthResponse>;
  refreshUser: () => Promise<UserResponse | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((auth: AuthResponse) => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, auth.token);
    setToken(auth.token);
    setUser(auth.user);
  }, []);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<UserResponse | null> => {
    const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setToken(null);
      setUser(null);
      return null;
    }

    try {
      const currentUser = await lorekeeperApi.getMe();
      setToken(storedToken);
      setUser(currentUser);
      return currentUser;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearSession();
      } else {
        setToken(storedToken);
        setUser(null);
      }
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    const hydrateSession = async () => {
      const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);

      if (!storedToken) {
        await Promise.resolve();
        if (active) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const currentUser = await lorekeeperApi.getMe();
        if (active) {
          setToken(storedToken);
          setUser(currentUser);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setUser(null);
        } else {
          setToken(storedToken);
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void hydrateSession();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<AuthResponse> => {
      const data = await lorekeeperApi.login(credentials);
      persistSession(data);
      return data;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: RegisterRequest): Promise<AuthResponse> => {
      const data = await lorekeeperApi.register(payload);
      persistSession(data);
      return data;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
        isLoading,
        login,
        register,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
}
