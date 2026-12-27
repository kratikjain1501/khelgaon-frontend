import { useState } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { SiteContentSportFilter } from '@/features/public/components/site-content-sport-filter';
import {
  SiteContentGrid,
  SiteContentGridSkeleton,
} from '@/features/public/components/site-content-grid';
import { GALLERY_IMAGES } from '@/features/public/data/site-content';
import { usePublicSiteContent } from '@/features/public/hooks/use-public-data';
import type { SiteContentItem } from '@/lib/api/site-content';

/** Campus photos shown until admins add activities from the dashboard. */
const DEFAULT_GALLERY = GALLERY_IMAGES.map(
  (image, index): SiteContentItem => ({
    contentId: -(index + 1),
    contentType: 'activity',
    title: image.alt,
    description: '',
    imageUrl: image.src,
    createdOn: null,
  }),
);

export function GalleryPage() {
  const [sportsId, setSportsId] = useState<number | null>(null);
  const { data: activities, isLoading } = usePublicSiteContent(
    'activity',
    sportsId,
  );

  const items =
    activities?.length
      ? activities
      : sportsId
        ? []
        : DEFAULT_GALLERY;

  return (
    <>
      <PageBanner
        title="Gallery"
        subtitle="Activities, events and training sessions at Maharana Pratap Khelgaon, Udaipur."
      />

      <PageContainer width="wide" className="space-y-8">
        <SiteContentSportFilter value={sportsId} onChange={setSportsId} />

        {isLoading ? (
          <SiteContentGridSkeleton count={6} />
        ) : items.length > 0 ? (
          <SiteContentGrid items={items} />
        ) : (
          <p className="text-muted-foreground text-center text-sm">
            No gallery photos for this sport yet.
          </p>
        )}
      </PageContainer>
    </>
  );
}