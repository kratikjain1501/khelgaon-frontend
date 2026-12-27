import { apiFetch } from '@/lib/api/client';

export interface PublicUserProfile {
  aadharNo: string;
  mobileNo: string;
  name: string;
  fatherName: string;
  address: string | null;
  bloodGroup: string | null;
  pincode: string | null;
  dateOfBirth: string | null;
  emergencyNumber: string | null;
  occupation: string | null;
  photoUrl?: string | null;
  hasProfilePhoto?: boolean;
}

export interface LookupUserByAadharResponse {
  found: boolean;
  user: PublicUserProfile | null;
  aadharLinkedToOtherMobile?: boolean;
  message?: string;
}

export function lookupUserByAadhar(
  aadharNo: string,
  verificationToken: string,
  purpose: 'enrollment' | 'booking',
) {
  return apiFetch<LookupUserByAadharResponse>('/public/users/lookup-by-aadhar', {
    method: 'POST',
    body: JSON.stringify({ aadharNo, verificationToken, purpose }),
  });
}