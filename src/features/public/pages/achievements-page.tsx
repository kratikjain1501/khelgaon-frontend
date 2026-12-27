import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { SiteContentSportFilter } from '@/features/public/components/site-content-sport-filter';
import {
  SiteContentGrid,
  SiteContentGridSkeleton,
} from '@/features/public/components/site-content-grid';
import { usePublicSiteContent } from '@/features/public/hooks/use-public-data';

export function AchievementsPage() {
  const [sportsId, setSportsId] = useState<number | null>(null);
  const {
    data: achievements,
    isLoading,
    isError,
  } = usePublicSiteContent('achievement', sportsId);

  return (
    <>
      <PageBanner
        title="Achievements"
        subtitle="Medals, records and milestones earned by athletes and teams of Maharana Pratap Khel Gaon."
      />

      <PageContainer width="wide" className="space-y-8">
        <SiteContentSportFilter value={sportsId} onChange={setSportsId} />

        {isLoading ? <SiteContentGridSkeleton count={6} /> : null}

        {achievements?.length ? (
          <SiteContentGrid items={achievements} />
        ) : null}

        {!isLoading && !achievements?.length ? (
          <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-border bg-card px-5 py-12 text-center sm:px-8">
            <span className="bg-brand-accent/20 text-primary flex size-14 items-center justify-center rounded-full">
              <Trophy className="size-7" aria-hidden />
            </span>
            <h2 className="text-foreground mt-4 text-lg font-bold">
              {isError
                ? 'Unable to load achievements'
                : sportsId
                  ? 'No achievements for this sport yet'
                  : 'Achievements coming soon'}
            </h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              {isError
                ? 'Please try again in a little while.'
                : 'Results and milestones of our athletes will be shared here.'}
            </p>
          </div>
        ) : null}
      </PageContainer>
    </>
  );
}