import { apiFetch } from '@/lib/api/client';
import type { PaginatedMeta } from '@/lib/api/enrollment';

export type { PaginatedMeta };

export type UserStatusFilter = 'active' | 'inactive' | 'all';

export interface AdminUserRecord {
  userId: number;
  name: string;
  aadharNo: string;
  mobileNo: string;
  fatherName: string;
  feeConcession: number;
  isActive: number;
  createdOn: string | null;
  roleId: number | null;
  roleName: string | null;
  sportsId: number | null;
  sportsName: string | null;
}

export interface AdminUsersQuery {
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  status?: UserStatusFilter;
  page?: number;
  limit?: number;
}

export interface PaginatedUsersResponse {
  data: AdminUserRecord[];
  meta: PaginatedMeta;
}

export interface CreateUserRequest {
  aadharNo: string;
  mobileNo: string;
  name: string;
  roleId: number;
  sportsId?: number;
  fatherName?: string;
  feeConcession?: number;
  isActive?: number;
  photoUrl?: string;
}

export interface UpdateUserRequest {
  aadharNo?: string;
  mobileNo?: string;
  name?: string;
  fatherName?: string;
  roleId?: number;
  sportsId?: number;
  feeConcession?: number;
  isActive?: number;
}

export async function getAdminUsers(query: AdminUsersQuery = {}) {
  const params = new URLSearchParams();

  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.createdFrom) params.set('createdFrom', query.createdFrom);
  if (query.createdTo) params.set('createdTo', query.createdTo);
  if (query.status) params.set('status', query.status);
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  const queryString = params.toString();
  const path = queryString ? `/users?${queryString}` : '/users';

  return apiFetch<PaginatedUsersResponse>(path);
}

export function createUser(payload: CreateUserRequest) {
  return apiFetch<AdminUserRecord>('/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateUser(id: number, payload: UpdateUserRequest) {
  return apiFetch<AdminUserRecord>(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function activateUser(id: number) {
  return apiFetch<AdminUserRecord>(`/users/${id}/activate`, {
    method: 'PATCH',
  });
}

export function deactivateUser(id: number) {
  return apiFetch<AdminUserRecord>(`/users/${id}/deactivate`, {
    method: 'PATCH',
  });
}

export function deleteUser(id: number) {
  return apiFetch<AdminUserRecord>(`/users/${id}`, {
    method: 'DELETE',
  });
}
