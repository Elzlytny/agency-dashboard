import type { ClientUser } from '../types/domain';
import { INITIAL_PORTAL_STATE } from '../data/mockData';

const AUTH_STORAGE_KEY = 'vektor_portal_auth_v1';

export interface AuthSession {
  user: ClientUser;
  signedInAt: string;
  rememberMe: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export const authService = {
  getStoredSession(): AuthSession | null {
    try {
      const localRaw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (localRaw) return JSON.parse(localRaw) as AuthSession;
      const sessionRaw = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (sessionRaw) return JSON.parse(sessionRaw) as AuthSession;
      return null;
    } catch {
      return null;
    }
  },

  async signIn(payload: LoginPayload): Promise<AuthSession> {
    await new Promise((resolve) => setTimeout(resolve, 550));

    const email = payload.email.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid work email address.');
    }
    if (!payload.password || payload.password.trim().length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const session: AuthSession = {
      user: {
        ...INITIAL_PORTAL_STATE.user,
        email: payload.email.trim(),
      },
      signedInAt: new Date().toISOString(),
      rememberMe: payload.rememberMe,
    };

    if (payload.rememberMe) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    return session;
  },

  async requestPasswordReset(email: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      throw new Error('Enter a valid email address to receive reset instructions.');
    }
  },

  signOut(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  },
};
