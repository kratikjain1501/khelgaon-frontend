import { useQuery } from '@tanstack/react-query';
import { getFeePeriods } from '@/lib/api/fee-periods';
import { getFees } from '@/lib/api/fees';
import { getSports } from '@/lib/api/sports';

export const publicSportsQueryKey = ['sports'] as const;
export const publicFeeStructureQueryKey = ['fee-structure'] as const;

export function usePublicSports() {
  return useQuery({
    queryKey: publicSportsQueryKey,
    queryFn: getSports,
  });
}

export function usePublicFeeStructure() {
  return useQuery({
    queryKey: publicFeeStructureQueryKey,
    queryFn: async () => {
      const [fees, periods] = await Promise.all([getFees(), getFeePeriods()]);
      return { fees, periods };
    },
  });
}
