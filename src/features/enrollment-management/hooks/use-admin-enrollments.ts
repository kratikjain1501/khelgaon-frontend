import { useQuery } from '@tanstack/react-query';
import {
  getAdminEnrollments,
  type AdminEnrollmentsQuery,
} from '@/lib/api/enrollment';

export function adminEnrollmentsQueryKey(query: AdminEnrollmentsQuery) {
  return ['admin-enrollments', query] as const;
}

export function useAdminEnrollments(query: AdminEnrollmentsQuery) {
  return useQuery({
    queryKey: adminEnrollmentsQueryKey(query),
    queryFn: () => getAdminEnrollments(query),
  });
}
