import {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
} from 'react';
import { User, AuthTokens } from '../types';
import { api } from '../api/client';

interface AuthContextType {
  user: User | null;
  tokens: AuthTokens | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedTokens = api.getTokens();
    if (storedTokens) {
      setTokens(storedTokens);
      try {
        const payload = JSON.parse(
          atob(storedTokens.accessToken.split('.')[1])
        );
        setUser({
          id: payload.user_id,
          username: payload.username,
          role: payload.role,
          email: payload.email,
        });
      } catch {}
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const newTokens = await api.login(username, password);
    setTokens(newTokens);
    const payload = JSON.parse(atob(newTokens.accessToken.split('.')[1]));
    setUser({
      id: payload.user_id,
      username: payload.username,
      role: payload.role,
      email: payload.email,
    });
  };

  const logout = () => {
    api.clearAuth();
    setUser(null);
    setTokens(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, tokens, login, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}