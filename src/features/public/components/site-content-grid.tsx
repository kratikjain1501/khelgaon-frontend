import { Link } from '@tanstack/react-router';
import { Trophy } from 'lucide-react';
import { ContentImage } from '@/components/site-content/content-image';
import type { SiteContentItem } from '@/lib/api/site-content';
import { canOpenSiteContentDetail } from '@/lib/site-content/photos';
import { cn } from '@/lib/utils';

function AchievementBadge() {
  return (
    <span className="bg-brand-accent absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-slate-900 uppercase shadow-sm">
      <Trophy className="size-3.5" aria-hidden />
      Achievement
    </span>
  );
}

function SiteContentCard({ item }: { item: SiteContentItem }) {
  const detailEnabled = canOpenSiteContentDetail(item.contentId);
  const cardClassName =
    'group focus-visible:ring-ring flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg focus-visible:ring-2 focus-visible:outline-none';

  const inner = (
    <>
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
        {detailEnabled ? (
          <span className="text-primary mt-3 text-sm font-semibold group-hover:underline">
            View details →
          </span>
        ) : null}
      </div>
    </>
  );

  if (!detailEnabled) {
    return <div className={cardClassName}>{inner}</div>;
  }

  if (item.contentType === 'achievement') {
    return (
      <Link
        to="/achievements/$contentId"
        params={{ contentId: String(item.contentId) }}
        className={cardClassName}
      >
        {inner}
      </Link>
    );
  }

  return (
    <Link
      to="/gallery/$contentId"
      params={{ contentId: String(item.contentId) }}
      className={cardClassName}
    >
      {inner}
    </Link>
  );
}

type SiteContentGridProps = {
  items: SiteContentItem[];
  className?: string;
};

/** Cards for achievements or gallery; each links to a full detail page when published from the CMS. */
export function SiteContentGrid({ items, className }: SiteContentGridProps) {
  return (
    <ul className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((item) => (
        <li key={item.contentId} className="min-w-0">
          <SiteContentCard item={item} />
        </li>
      ))}
    </ul>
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