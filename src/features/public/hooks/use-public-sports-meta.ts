import { useMemo } from 'react';

import { usePublicSports } from '@/features/public/hooks/use-public-data';

export function usePublicSportsMeta() {
  const query = usePublicSports();

  return useMemo(() => {
    const sports = query.data ?? [];

    const count = sports.length;

    const names = sports.map((sport) => sport.sportsName);

    const countLabel = count > 0 ? String(count) : '—';

    const countWithPlus = count >= 10 ? `${count}+` : countLabel;

    return {
      ...query,

      sports,

      count,

      names,

      countLabel,

      countWithPlus,

      hasSports: count > 0,

      sportNamesForMarquee: names.length > 0 ? names : [],
    };
  }, [
    query.data,
    query.error,
    query.isError,
    query.isLoading,
    query.isFetching,
  ]);
}
