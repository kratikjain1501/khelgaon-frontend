import { PageContainer } from '@/components/layout/page-container';
import { SectionHeader } from '@/components/layout/section-header';
import { PageBanner } from '@/features/public/components/page-banner';
import { NewsCard } from '@/features/public/components/news-card';
import { NEWS_ITEMS } from '@/features/public/data/news';
import { uiConfig } from '@/styles/ui-config';

export function PressNotePage() {
  return (
    <>
      <PageBanner
        title="News & Press"
        subtitle="Latest announcements, events, and updates from Maharana Pratap Khel Gaon Society."
      />

      <PageContainer width="wide">
        <SectionHeader
          eyebrow="MPKG Updates"
          title="News & Campus Highlights"
          subtitle="Official news from Maharana Pratap Khelgaon — infrastructure, events, training programmes, and society announcements."
          className="mb-10"
        />

        <div className={`grid sm:grid-cols-2 lg:grid-cols-3 ${uiConfig.gap.gridLg}`}>
          {NEWS_ITEMS.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      </PageContainer>
    </>
  );
}
