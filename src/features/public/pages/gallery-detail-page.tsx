import { useParams } from '@tanstack/react-router';
import { SiteContentDetailPage } from '@/features/public/pages/site-content-detail-page';

export function GalleryDetailPage() {
  const { contentId } = useParams({ strict: false }) as { contentId: string };
  const id = Number(contentId);

  return (
    <SiteContentDetailPage contentType="activity" contentId={Number.isFinite(id) ? id : 0} />
  );
}