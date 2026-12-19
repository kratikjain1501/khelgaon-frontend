import { apiFetch } from '@/lib/api/client';
import type { AuthUser } from '@/lib/auth/permissions';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken?: string;
  user: AuthUser;
}

export interface LoginWithOtpRequest {
  verificationToken: string;
}

export function login(credentials: LoginRequest) {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function loginWithOtp(payload: LoginWithOtpRequest) {
  return apiFetch<LoginResponse>('/auth/login/otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getCurrentUser() {
  return apiFetch<AuthUser>('/auth/me');
}

export function logoutSession() {
  return apiFetch<{ message: string }>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
