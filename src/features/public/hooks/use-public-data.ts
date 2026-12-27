import { useQuery } from '@tanstack/react-query';
import { getFeePeriods } from '@/lib/api/fee-periods';
import { getFees } from '@/lib/api/fees';
import {
  getPublishedSiteContent,
  siteContentQueryKeys,
  type SiteContentType,
} from '@/lib/api/site-content';
import { getSports } from '@/lib/api/sports';

export const publicSportsQueryKey = ['sports'] as const;
export const publicFeeStructureQueryKey = ['fee-structure'] as const;

export function usePublicSports() {
  return useQuery({
    queryKey: publicSportsQueryKey,
    queryFn: getSports,
  });
}

/** Achievements or gallery activities that admins have published on the website. */
export function usePublicSiteContent(
  type: SiteContentType,
  sportsId?: number | null,
) {
  return useQuery({
    queryKey: siteContentQueryKeys.published(type, sportsId),
    queryFn: () => getPublishedSiteContent(type, sportsId),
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
