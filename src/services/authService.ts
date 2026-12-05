import type { ClientUser } from '../types/domain';
import { apiRequest } from './apiClient';

export interface AuthSession {
  user: ClientUser;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  company: string;
  jobTitle?: string;
  rememberMe: boolean;
}

interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'client' | 'owner';
    company?: string;
    avatarInitials: string;
  };
}

function mapUser(u: AuthResponse['user']): ClientUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role === 'owner' ? 'Agency Owner' : 'Client',
    company: u.company ?? 'Client Workspace',
    avatarInitials: u.avatarInitials,
  };
}

export const authService = {
  async getCurrentSession(): Promise<AuthSession | null> {
    try {
      const res = await apiRequest<{ user: AuthResponse['user'] | null }>(
        '/api/auth/session',
      );
      return res.user ? { user: mapUser(res.user) } : null;
    } catch {
      return null;
    }
  },

  async signIn(payload: LoginPayload): Promise<AuthSession> {
    const res = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password,
        rememberMe: payload.rememberMe,
      }),
    });
    return { user: mapUser(res.user) };
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    const res = await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        password: payload.password,
        company: payload.company.trim(),
        jobTitle: payload.jobTitle?.trim(),
        rememberMe: payload.rememberMe,
      }),
    });
    return { user: mapUser(res.user) };
  },

  async requestPasswordReset(email: string): Promise<{ devResetToken?: string }> {
    return apiRequest<{ ok: boolean; devResetToken?: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      },
    );
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  async signOut(): Promise<void> {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network failures
    }
  },
};
