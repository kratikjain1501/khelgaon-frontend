import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createRole,
  deleteRole,
  getRole,
  getRoles,
  updateRole,
  type CreateRoleRequest,
  type UpdateRoleRequest,
} from '@/lib/api/roles';
import { withMutationToast } from '@/lib/mutation-toast';

export const rolesQueryKey = ['roles'] as const;

export function roleQueryKey(id: number) {
  return ['roles', id] as const;
}

export function useRoles() {
  return useQuery({
    queryKey: rolesQueryKey,
    queryFn: getRoles,
  });
}

export function useRole(id: number | null) {
  return useQuery({
    queryKey: roleQueryKey(id ?? 0),
    queryFn: () => getRole(id!),
    enabled: id !== null,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRoleRequest) => createRole(payload),
    ...withMutationToast({
      successMessage: 'Role created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: rolesQueryKey });
      },
    }),
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateRoleRequest;
    }) => updateRole(id, payload),
    ...withMutationToast({
      successMessage: 'Role updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: rolesQueryKey });
        void queryClient.invalidateQueries({
          queryKey: roleQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteRole(id),
    ...withMutationToast({
      successMessage: 'Role deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: rolesQueryKey });
      },
    }),
  });
}
