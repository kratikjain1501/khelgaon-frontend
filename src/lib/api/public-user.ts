import { apiFetch } from '@/lib/api/client';

export interface PublicUserProfile {
  aadharNo: string;
  mobileNo: string;
  name: string;
  fatherName: string;
  correspondenceAddress: string | null;
  permanentAddress: string | null;
  bloodGroup: string | null;
  pincode: string | null;
  dateOfBirth: string | null;
  emergencyNumber: string | null;
  occupation: string | null;
}

export interface LookupUserByAadharResponse {
  found: boolean;
  user: PublicUserProfile | null;
}

export function lookupUserByAadhar(aadharNo: string) {
  return apiFetch<LookupUserByAadharResponse>('/public/users/lookup-by-aadhar', {
    method: 'POST',
    body: JSON.stringify({ aadharNo }),
  });
}
