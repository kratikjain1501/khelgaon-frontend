import { useQuery } from '@tanstack/react-query';
import { getAdminUsers, type AdminUsersQuery } from '@/lib/api/users';

export function adminUsersQueryKey(query: AdminUsersQuery) {
  return ['admin-users', query] as const;
}

export function useAdminUsers(query: AdminUsersQuery) {
  return useQuery({
    queryKey: adminUsersQueryKey(query),
    queryFn: () => getAdminUsers(query),
  });
}
