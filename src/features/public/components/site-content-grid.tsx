import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { ContentImage } from '@/components/site-content/content-image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import type { SiteContentItem } from '@/lib/api/site-content';
import { cn } from '@/lib/utils';

function AchievementBadge() {
  return (
    <span className="bg-brand-accent absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-slate-900 uppercase shadow-sm">
      <Trophy className="size-3.5" aria-hidden />
      Achievement
    </span>
  );
}

function SiteContentCard({
  item,
  onOpen,
}: {
  item: SiteContentItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group focus-visible:ring-ring flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg focus-visible:ring-2 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <ContentImage
          src={item.imageUrl}
          alt=""
          type={item.contentType}
          className="size-full transition duration-500 group-hover:scale-105"
        />
        {item.contentType === 'achievement' ? <AchievementBadge /> : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-foreground text-base leading-snug font-bold break-words">
          {item.title}
        </h3>
        {item.description ? (
          <p className="text-muted-foreground mt-2 line-clamp-3 text-sm leading-relaxed break-words">
            {item.description}
          </p>
        ) : null}
      </div>
    </button>
  );
}

function resolveGalleryUrls(item: SiteContentItem) {
  const fromApi = item.imageUrls?.filter(Boolean) ?? [];
  if (fromApi.length > 0) {
    return fromApi;
  }

  return item.imageUrl?.trim() ? [item.imageUrl.trim()] : [];
}

function SiteContentDialog({
  item,
  onClose,
}: {
  item: SiteContentItem | null;
  onClose: () => void;
}) {
  const galleryUrls = item ? resolveGalleryUrls(item) : [];

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      {item ? (
        <DialogContent className="bg-card max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl gap-0 overflow-y-auto rounded-2xl p-0 [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-card [&>button]:p-1.5 [&>button]:opacity-100 [&>button]:shadow-md">
          <div className="relative space-y-0">
            {galleryUrls.map((src, index) => (
              <div key={`${src}-${index}`} className="relative">
                <ContentImage
                  src={src}
                  alt={item.title}
                  type={item.contentType}
                  className="aspect-[16/10] w-full"
                />
                {item.contentType === 'achievement' && index === 0 ? (
                  <AchievementBadge />
                ) : null}
              </div>
            ))}
            {galleryUrls.length === 0 ? (
              <ContentImage
                src={item.imageUrl}
                alt={item.title}
                type={item.contentType}
                className="aspect-[16/10] w-full"
              />
            ) : null}
          </div>
          <div className="space-y-3 p-5 sm:p-7">
            <DialogTitle className="text-xl leading-snug font-bold break-words">
              {item.title}
            </DialogTitle>
            <DialogDescription
              className={cn(
                'text-sm leading-relaxed break-words whitespace-pre-line',
                !item.description && 'sr-only',
              )}
            >
              {item.description || item.title}
            </DialogDescription>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

type SiteContentGridProps = {
  items: SiteContentItem[];
  className?: string;
};

/** Cards for achievements or gallery activities; a card opens the full photo and text. */
export function SiteContentGrid({ items, className }: SiteContentGridProps) {
  const [openItem, setOpenItem] = useState<SiteContentItem | null>(null);

  return (
    <>
      <ul className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-3', className)}>
        {items.map((item) => (
          <li key={item.contentId} className="min-w-0">
            <SiteContentCard item={item} onOpen={() => setOpenItem(item)} />
          </li>
        ))}
      </ul>

      <SiteContentDialog item={openItem} onClose={() => setOpenItem(null)} />
    </>
  );
}

export function SiteContentGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="aspect-[4/3] animate-pulse bg-muted" />
          <div className="space-y-2 p-5">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
