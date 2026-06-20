import { apiFetch } from '@/lib/api/client';

export type OtpPurpose = 'login' | 'enrollment' | 'booking';

export interface SendOtpRequest {
  mobileNo: string;
  purpose: OtpPurpose;
}

export interface SendOtpResponse {
  message: string;
  expiresInSeconds: number;
  provider: string;
}

export interface VerifyOtpRequest {
  mobileNo: string;
  otp: string;
  purpose: OtpPurpose;
}

export interface VerifyOtpResponse {
  verificationToken: string;
  mobileNo: string;
  purpose: OtpPurpose;
}

export function sendOtp(payload: SendOtpRequest) {
  return apiFetch<SendOtpResponse>('/otp/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function verifyOtp(payload: VerifyOtpRequest) {
  return apiFetch<VerifyOtpResponse>('/otp/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
