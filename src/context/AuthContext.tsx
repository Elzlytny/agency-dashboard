import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  authService,
  type AuthSession,
  type LoginPayload,
  type RegisterPayload,
} from '../services/authService';
import type { ClientUser } from '../types/domain';

interface AuthContextValue {
  session: AuthSession | null;
  user: ClientUser | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean;
  signIn: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .getCurrentSession()
      .then((res) => {
        if (active) setSession(res);
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (payload: LoginPayload) => {
    const nextSession = await authService.signIn(payload);
    setSession(nextSession);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const nextSession = await authService.register(payload);
    setSession(nextSession);
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      isCheckingSession,
      signIn,
      register,
      signOut,
    }),
    [session, isCheckingSession, signIn, register, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
