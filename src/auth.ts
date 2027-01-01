import { API_ORIGIN } from './config';
import type { User } from './types';

export interface AuthResponse {
  token: string;
  user: User;
}

interface ApiErrorBody {
  error?: string;
  message?: string;
}

async function postJson<T>(path: string, payload: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_ORIGIN}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Could not reach the Manyatamart server. Please try again in a moment.');
  }

  const body = (await response.json().catch(() => ({}))) as ApiErrorBody;
  if (!response.ok) {
    throw new Error(body.error || body.message || 'Something went wrong. Please try again.');
  }
  return body as T;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  referralCode?: string;
  accountType?: 'customer' | 'partner';
  businessName?: string;
  businessDescription?: string;
  address?: string;
  gstNumber?: string;
}

export const registerUser = (payload: RegisterPayload) => postJson<AuthResponse>('/auth/register', payload);

export const loginUser = (payload: { email: string; password: string }) =>
  postJson<AuthResponse>('/auth/login', payload);

export async function fetchCurrentUser(): Promise<User | null> {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const response = await fetch(`${API_ORIGIN}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      clearSession();
      return null;
    }
    const body = (await response.json()) as { user: User };
    localStorage.setItem('user', JSON.stringify(body.user));
    return body.user;
  } catch {
    return null;
  }
}

export function getHomeRouteForRole(role?: string): string {
  if (role === 'super_admin') return '/admin';
  if (role === 'partner') return '/partner/dashboard';
  return '/dashboard';
}

export function saveSession(response: AuthResponse) {
  localStorage.setItem('token', response.token);
  localStorage.setItem('user', JSON.stringify(response.user));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
