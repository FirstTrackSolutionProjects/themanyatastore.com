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
    throw new Error('Could not reach the ManyataStore server. Please try again in a moment.');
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
}

export const registerUser = (payload: RegisterPayload) => postJson<AuthResponse>('/auth/register', payload);

export const loginUser = (payload: { email: string; password: string }) =>
  postJson<AuthResponse>('/auth/login', payload);

export function saveSession(response: AuthResponse) {
  localStorage.setItem('token', response.token);
  localStorage.setItem('user', JSON.stringify(response.user));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
