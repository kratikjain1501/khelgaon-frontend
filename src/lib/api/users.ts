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
  post: string | null;
  feeConcession: number;
  isActive: number;
  createdOn: string | null;
  roleId: number | null;
  roleName: string | null;
  sportsId: number | null;
  sportsName: string | null;
  photoUrl: string | null;
}

export interface AdminUsersQuery {
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  status?: UserStatusFilter;
  roleId?: number;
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
  post?: string;
  feeConcession?: number;
  isActive?: number;
  photoUrl?: string;
}

export interface UpdateUserRequest {
  aadharNo?: string;
  mobileNo?: string;
  name?: string;
  fatherName?: string;
  post?: string;
  roleId?: number;
  sportsId?: number;
  feeConcession?: number;
  isActive?: number;
}

export function buildAdminUsersSearchParams(query: AdminUsersQuery = {}) {
  const params = new URLSearchParams();

  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.createdFrom) params.set('createdFrom', query.createdFrom);
  if (query.createdTo) params.set('createdTo', query.createdTo);
  if (query.status) params.set('status', query.status);
  if (query.roleId) params.set('roleId', String(query.roleId));
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  return params;
}

export function adminUsersExportPath(query: AdminUsersQuery = {}) {
  const { page: _page, limit: _limit, ...filters } = query;
  const queryString = buildAdminUsersSearchParams(filters).toString();
  return queryString ? `/users/export?${queryString}` : '/users/export';
}

export async function getAdminUsers(query: AdminUsersQuery = {}) {
  const queryString = buildAdminUsersSearchParams(query).toString();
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
