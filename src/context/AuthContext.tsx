import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getMe, loginDemo, loginWithFirebaseToken } from '../api/authApi';
import { firebaseAuth, hasFirebaseConfig } from '../lib/firebase';
import { setAuthToken } from '../lib/http';
import type { AuthUser } from '../types/api';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isDemo: boolean;
  loginWithGoogle: () => Promise<void>;
  loginInDemoMode: () => Promise<void>;
  logout: () => void;
}

const TOKEN_KEY = 'rotas_ml_token';
const DEMO_KEY = 'rotas_ml_demo';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const applySession = useCallback((nextToken: string, nextUser: AuthUser, demoMode = false) => {
    setToken(nextToken);
    setUser(nextUser);
    setIsDemo(demoMode);
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(DEMO_KEY, demoMode ? '1' : '0');
    setAuthToken(nextToken);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedDemo = localStorage.getItem(DEMO_KEY) === '1';

      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        setAuthToken(storedToken);
        const me = await getMe();
        setToken(storedToken);
        setUser(me);
        setIsDemo(storedDemo);
      } catch (_error) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(DEMO_KEY);
        setAuthToken(null);
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!firebaseAuth || !hasFirebaseConfig) {
      throw new Error('Firebase Web SDK não configurado no frontend (.env).');
    }

    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(firebaseAuth, provider);
    const idToken = await credential.user.getIdToken(true);
    const session = await loginWithFirebaseToken(idToken);
    applySession(session.token, session.user, false);
  }, [applySession]);

  const loginInDemoMode = useCallback(async () => {
    const session = await loginDemo();
    applySession(session.token, session.user, true);
  }, [applySession]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setIsDemo(false);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(DEMO_KEY);
    setAuthToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      isDemo,
      loginWithGoogle,
      loginInDemoMode,
      logout,
    }),
    [user, token, loading, isDemo, loginWithGoogle, loginInDemoMode, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return context;
};
