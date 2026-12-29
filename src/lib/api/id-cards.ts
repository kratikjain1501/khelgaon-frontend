import { apiFetch } from '@/lib/api/client';

export type IdCardRecord = {
  cardKey: string;
  userId: number;
  roleName: string;
  cardTitle: string;
  roleLabel: string;
  holderName: string;
  fatherName: string;
  aadharNo: string;
  mobileNo: string;
  memberId: string;
  displayId?: string;
  sportName?: string | null;
  photoUrl: string;
  post?: string | null;
  verifyUrl: string;
};

export type VerifiedIdCardRecord = {
  valid: true;
  userId: number;
  publicProfileId: string;
  profileUrl: string;
  roleName: string;
  cardTitle: string;
  roleLabel: string;
  holderName: string;
  fatherName: string;
  memberId: string;
  photoUrl: string;
  aadharMasked: string;
};

export function getMyIdCards() {
  return apiFetch<IdCardRecord[]>('/id-cards/me');
}

export function verifyIdCard(userId: number, role: string) {
  const params = new URLSearchParams({ role });
  return apiFetch<VerifiedIdCardRecord>(
    `/public/id-cards/verify/${userId}?${params.toString()}`,
  );
}