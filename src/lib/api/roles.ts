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

export const PROTECTED_ROLE_NAME = 'Super Admin';
