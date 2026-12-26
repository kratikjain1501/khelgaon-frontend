import { apiFetch } from '@/lib/api/client';

export interface Role {
  roleId: number;
  roleName: string;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateRoleRequest {
  roleName: string;
  isActive?: number;
}

export interface UpdateRoleRequest {
  roleName?: string;
  isActive?: number;
}

export function getRoles() {
  return apiFetch<Role[]>('/roles');
}

export function getRole(id: number) {
  return apiFetch<Role>(`/roles/${id}`);
}

export function createRole(payload: CreateRoleRequest) {
  return apiFetch<Role>('/roles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateRole(id: number, payload: UpdateRoleRequest) {
  return apiFetch<Role>(`/roles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteRole(id: number) {
  return apiFetch<Role>(`/roles/${id}`, {
    method: 'DELETE',
  });
}

/** Must match backend SYSTEM_SEEDED_ROLE_NAMES */
export const SYSTEM_SEEDED_ROLE_NAMES = [
  'Super Admin',
  'Coach',
  'Student',
  'Member',
  'External User',
  'Member Family Member',
] as const;

export const PROTECTED_ROLE_NAME = 'Super Admin';

export function isSystemSeededRole(roleName: string) {
  return (SYSTEM_SEEDED_ROLE_NAMES as readonly string[]).includes(roleName);
}
