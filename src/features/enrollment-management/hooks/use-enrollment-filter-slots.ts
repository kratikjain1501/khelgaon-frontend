import { useQuery } from '@tanstack/react-query';
import { getEnrollmentFilterSlots } from '@/lib/api/enrollment';

export function useEnrollmentFilterSlots(sportsId: number | undefined) {
  return useQuery({
    queryKey: ['enrollment-filter-slots', sportsId],
    queryFn: () => getEnrollmentFilterSlots(sportsId!),
    enabled: sportsId != null && sportsId > 0,
  });
}