import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  activateUser,
  createUser,
  deactivateUser,
  deleteUser,
  updateUser,
  type CreateUserRequest,
  type UpdateUserRequest,
} from '@/lib/api/users';
import { withMutationToast } from '@/lib/mutation-toast';

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserRequest) => createUser(payload),
    ...withMutationToast({
      successMessage: 'User created successfully',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: number;
      payload: UpdateUserRequest;
    }) => updateUser(userId, payload),
    ...withMutationToast({
      successMessage: 'User updated successfully',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      },
    }),
  });
}

export function useActivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: number) => activateUser(userId),
    ...withMutationToast({
      successMessage: 'User activated successfully',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      },
    }),
  });
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: number) => deactivateUser(userId),
    ...withMutationToast({
      successMessage: 'User deactivated successfully',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      },
    }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: number) => deleteUser(userId),
    ...withMutationToast({
      successMessage: 'User deleted successfully',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}
