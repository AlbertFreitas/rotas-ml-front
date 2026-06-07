import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useLocation, useNavigate } from 'react-router-dom';
import { getMe, loginDemo, loginWithFirebaseToken } from '../api/authApi';
import { AUTH_MESSAGES } from '../constants/feedbackMessages';
import { firebaseAuth, hasFirebaseConfig } from '../lib/firebase';
import { setAuthToken } from '../lib/http';
import { showInfo, showWarning } from '../lib/toast';
import type { AuthUser } from '../types/api';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isDemo: boolean;
  loginWithGoogle: () => Promise<void>;
  loginInDemoMode: () => Promise<void>;
  logout: (options?: { silent?: boolean }) => void;
}

const TOKEN_KEY = 'sobrarota_token';
const DEMO_KEY = 'sobrarota_demo';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const sessionExpiredToastShown = useRef(false);

  const applySession = useCallback((nextToken: string, nextUser: AuthUser, demoMode = false) => {
    sessionExpiredToastShown.current = false;
    setToken(nextToken);
    setUser(nextUser);
    setIsDemo(demoMode);
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(DEMO_KEY, demoMode ? '1' : '0');
    setAuthToken(nextToken);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    setIsDemo(false);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(DEMO_KEY);
    setAuthToken(null);
  }, []);

  const expireSession = useCallback(
    (options?: { showToast?: boolean }) => {
      const hasStoredSession = Boolean(token || localStorage.getItem(TOKEN_KEY));

      if (options?.showToast !== false && hasStoredSession && !sessionExpiredToastShown.current) {
        showWarning(AUTH_MESSAGES.sessionExpired);
        sessionExpiredToastShown.current = true;
      }

      clearSession();

      if (location.pathname !== '/login') {
        navigate('/login', {
          replace: true,
          state: { from: location.pathname + location.search },
        });
      }
    },
    [clearSession, location.pathname, location.search, navigate, token]
  );

  useEffect(() => {
    const handleSessionExpired = () => {
      expireSession();
    };

    window.addEventListener('sobrarota:session-expired', handleSessionExpired);
    return () => window.removeEventListener('sobrarota:session-expired', handleSessionExpired);
  }, [expireSession]);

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
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          expireSession();
        } else {
          clearSession();
        }
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, [clearSession, expireSession]);

  const loginWithGoogle = useCallback(async () => {
    if (!firebaseAuth || !hasFirebaseConfig) {
      throw new Error('Login indisponível no momento. Verifique as configurações do aplicativo e tente novamente.');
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

  const logout = useCallback(
    (options?: { silent?: boolean }) => {
      clearSession();
      if (!options?.silent) {
        showInfo(AUTH_MESSAGES.logoutSuccess);
      }
    },
    [clearSession]
  );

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
