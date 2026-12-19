import { apiFetch } from '@/lib/api/client';

export interface PublicProfileGuardian {
  name: string;
  mobileNo: string;
  relationshipLabel: string | null;
  publicProfileId: string;
}

export interface PublicProfileResponse {
  publicProfileId: string;
  holderName: string;
  fatherName: string;
  aadharNo: string;
  mobileNo: string;
  emergencyNumber: string;
  address: string | null;
  pincode: string | null;
  bloodGroup: string | null;
  dateOfBirth: string | null;
  photoUrl: string;
  roleNames: string[];
  roleLabels: string[];
  guardian: PublicProfileGuardian | null;
  profileUrl: string;
}

export function getPublicProfile(publicProfileId: string) {
  return apiFetch<PublicProfileResponse>(
    `/public/profiles/${encodeURIComponent(publicProfileId)}`,
  );
}