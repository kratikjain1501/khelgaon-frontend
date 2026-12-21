import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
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
  const { data: activities, isLoading } = usePublicSiteContent('activity');

  return (
    <>
      <PageBanner
        title="Gallery"
        subtitle="Activities, events and training sessions at Maharana Pratap Khel Gaon, Udaipur."
      />

      <PageContainer width="wide">
        {isLoading ? (
          <SiteContentGridSkeleton count={6} />
        ) : (
          <SiteContentGrid
            items={activities?.length ? activities : DEFAULT_GALLERY}
          />
        )}
      </PageContainer>
    </>
  );
}
