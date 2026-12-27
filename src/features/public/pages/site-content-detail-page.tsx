import { Link } from '@tanstack/react-router';
import { ArrowLeft, Calendar, Images, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '@/components/layout/page-container';
import { ContentImage } from '@/components/site-content/content-image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  getPublishedSiteContentItem,
  siteContentQueryKeys,
  type SiteContentType,
} from '@/lib/api/site-content';
import { getSiteContentPhotos } from '@/lib/site-content/photos';
import { formatDate } from '@/lib/format/date';
import { formatAchievementLevel } from '@/lib/site-content/achievement-levels';
type SiteContentDetailPageProps = {
  contentType: SiteContentType;
  contentId: number;
};

export function SiteContentDetailPage({
  contentType,
  contentId,
}: SiteContentDetailPageProps) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const { data: item, isLoading, isError } = useQuery({
    queryKey: siteContentQueryKeys.publishedItem(contentType, contentId),
    queryFn: () => getPublishedSiteContentItem(contentId, contentType),
  });

  const listLabel = contentType === 'achievement' ? 'Achievements' : 'Gallery';
  const photos = item ? getSiteContentPhotos(item) : null;

  return (
    <div className="bg-background min-h-[60vh] pb-16">
      <div className="border-border border-b bg-card/80">
        <PageContainer width="wide" className="py-4">
          <Button variant="ghost" size="sm" className="-ml-2 gap-2" asChild>
            <Link
              to={
                contentType === 'achievement' ? '/achievements' : '/gallery'
              }
            >
              <ArrowLeft className="size-4" />
              Back to {listLabel}
            </Link>
          </Button>
        </PageContainer>
      </div>

      <PageContainer width="wide" className="pt-8">
        {isLoading ? (
          <SiteContentDetailSkeleton />
        ) : null}

        {isError || (!isLoading && !item) ? (
          <DetailNotFound
            title="Content not found"
            message="This item may have been removed or is no longer published."
            contentType={contentType}
            listLabel={listLabel}
          />
        ) : null}

        {item && photos ? (
          <article className="mx-auto max-w-5xl space-y-10">
            <header className="space-y-4">
              {contentType === 'achievement' ? (
                <span className="bg-brand-accent/90 text-foreground inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-wide uppercase shadow-sm">
                  <Trophy className="size-4" aria-hidden />
                  Achievement
                </span>
              ) : (
                <span className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-wide uppercase">
                  <Images className="size-4" aria-hidden />
                  Gallery
                </span>
              )}

              <h1 className="text-foreground text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
                {item.title}
              </h1>

              {contentType === 'achievement' ? (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {[
                    item.sportsName,
                    item.achievementCategory,
                    formatAchievementLevel(item.achievementLevel),
                    item.tournamentName,
                  ]
                    .filter(Boolean)
                    .map((label) => (
                      <li
                        key={label}
                        className="bg-muted text-foreground rounded-full px-3 py-1 text-xs font-semibold"
                      >
                        {label}
                      </li>
                    ))}
                </ul>
              ) : item.sportsName ? (
                <p className="text-primary text-sm font-semibold">
                  {item.sportsName}
                </p>
              ) : null}

              {item.createdOn ? (
                <p className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Calendar className="size-4" aria-hidden />
                  {formatDate(item.createdOn)}
                </p>
              ) : null}
            </header>

            {photos.cover ? (
              <button
                type="button"
                onClick={() => setLightboxSrc(photos.cover)}
                className="group relative block w-full overflow-hidden rounded-3xl border border-border bg-muted shadow-lg transition hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <ContentImage
                  src={photos.cover}
                  alt={item.title}
                  type={contentType}
                  className="aspect-[16/10] max-h-[min(72vh,640px)] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
              </button>
            ) : (
              <ContentImage
                src={null}
                alt={item.title}
                type={contentType}
                className="aspect-[16/10] w-full rounded-3xl"
              />
            )}

            {item.description?.trim() ? (
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-foreground text-lg font-semibold">About</h2>
                <p className="text-muted-foreground mt-3 text-base leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>
            ) : null}

            {photos.extras.length > 0 ? (
              <section className="space-y-5">
                <div>
                  <h2 className="text-foreground text-xl font-bold">More photos</h2>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Tap any image to view it larger.
                  </p>
                </div>

                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.extras.map((src, index) => (
                    <li key={`${src}-${index}`}>
                      <button
                        type="button"
                        onClick={() => setLightboxSrc(src)}
                        className="group block w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        <ContentImage
                          src={src}
                          alt={`${item.title} — photo ${index + 2}`}
                          type={contentType}
                          className="aspect-[4/3] w-full transition duration-300 group-hover:scale-105"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>
        ) : null}
      </PageContainer>

      <Dialog
        open={lightboxSrc !== null}
        onOpenChange={(open) => !open && setLightboxSrc(null)}
      >
        <DialogContent className="max-h-[95dvh] max-w-5xl gap-0 overflow-hidden rounded-2xl border-0 bg-black/95 p-0 [&>button]:hidden">
          <DialogTitle className="sr-only">Photo preview</DialogTitle>
          {lightboxSrc ? (
            <div className="relative flex max-h-[95dvh] items-center justify-center p-2 sm:p-4">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute top-3 right-3 z-10 rounded-full"
                onClick={() => setLightboxSrc(null)}
                aria-label="Close preview"
              >
                <X className="size-5" />
              </Button>
              <img
                src={lightboxSrc}
                alt=""
                className="max-h-[90dvh] w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SiteContentDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-8" aria-hidden>
      <div className="h-8 w-2/3 rounded-lg bg-muted" />
      <div className="aspect-[16/10] rounded-3xl bg-muted" />
      <div className="h-32 rounded-2xl bg-muted" />
    </div>
  );
}

function DetailNotFound({
  title,
  message,
  contentType,
  listLabel,
}: {
  title: string;
  message: string;
  contentType: SiteContentType;
  listLabel: string;
}) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <h2 className="text-foreground text-lg font-bold">{title}</h2>
      <p className="text-muted-foreground mt-2 text-sm">{message}</p>
      <Button className="mt-6" asChild>
        <Link
          to={contentType === 'achievement' ? '/achievements' : '/gallery'}
        >
          Back to {listLabel}
        </Link>
      </Button>
    </div>
  );
}