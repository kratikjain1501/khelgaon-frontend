import { apiFetch } from '@/lib/api/client';

export interface MemberSummary {
  userId: number;
  publicProfileId: string;
  name: string;
  fatherName: string;
  aadharNo: string;
  mobileNo: string;
  isActive: number;
  createdOn: string | null;
}

export interface FamilyMemberRow {
  familyMemberId: number;
  linkId: number;
  relationshipLabel: string | null;
  familyUserId: number | null;
  publicProfileId: string | null;
  name: string;
  fatherName: string;
  aadharNo: string;
  mobileNo: string;
  isActive: number;
  photoUrl: string | null;
  roleNames: string[];
}

export interface CreateMemberPayload {
  aadharNo: string;
  mobileNo: string;
  name: string;
  fatherName?: string;
  address: string;
  pincode?: string;
  emergencyNumber?: string;
  photoUrl?: string;
}

export interface CreateFamilyMemberPayload {
  aadharNo: string;
  /** Server uses the member account mobile; do not collect separately in forms. */
  mobileNo?: string;
  name: string;
  fatherName?: string;
  relationshipLabel?: string;
  address: string;
  pincode?: string;
  bloodGroup?: string;
  dateOfBirth?: string;
  emergencyNumber?: string;
  photoUrl?: string;
}

export function listMembers() {
  return apiFetch<MemberSummary[]>('/members');
}

export function createMember(payload: CreateMemberPayload) {
  return apiFetch<MemberSummary>('/members', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listMyFamily() {
  return apiFetch<FamilyMemberRow[]>('/members/me/family');
}

export function createMyFamilyMember(payload: CreateFamilyMemberPayload) {
  return apiFetch('/members/me/family', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listMemberFamily(memberUserId: number) {
  return apiFetch<FamilyMemberRow[]>(`/members/${memberUserId}/family`);
}

export function createFamilyMember(
  memberUserId: number,
  payload: CreateFamilyMemberPayload,
) {
  return apiFetch(`/members/${memberUserId}/family`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFamilyMember(
  linkId: number,
  payload: Partial<CreateFamilyMemberPayload> & { relationshipLabel?: string },
) {
  return apiFetch(`/members/family/${linkId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function removeFamilyMember(linkId: number) {
  return apiFetch<{ removed: boolean }>(`/members/family/${linkId}`, {
    method: 'DELETE',
  });
}