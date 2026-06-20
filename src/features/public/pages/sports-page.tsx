import { PageContainer } from '@/components/layout/page-container';
import { SectionHeader } from '@/components/layout/section-header';
import { PageBanner } from '@/features/public/components/page-banner';
import { SportsGrid } from '@/features/public/components/sports-grid';
import { usePublicSportsMeta } from '@/features/public/hooks/use-public-sports-meta';

export function SportsPage() {
  const { sports, count, isLoading, isError } = usePublicSportsMeta();

  return (
    <>
      <PageBanner
        title="Sports"
        subtitle={
          count > 0
            ? `Maharana Pratap Khel Gaon offers ${count} sport${count === 1 ? '' : 's'} with dedicated facilities and coaching.`
            : 'Maharana Pratap Khel Gaon offers dedicated facilities and coaching across multiple sports.'
        }
      />

      <PageContainer width="wide">
        <SectionHeader
          align="center"
          eyebrow="Practice makes perfect"
          title="Games & Facilities"
          className="mb-10"
        />

        {isLoading ? (
          <p className="text-muted-foreground text-center text-sm">
            Loading sports...
          </p>
        ) : null}

        {isError ? (
          <p className="text-destructive text-center text-sm">
            Unable to load sports right now. Please try again later.
          </p>
        ) : null}

        {!isLoading && !isError ? <SportsGrid sports={sports} /> : null}
      </PageContainer>
    </>
  );
}
