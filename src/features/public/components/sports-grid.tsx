import { Link } from '@tanstack/react-router';

import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Sport } from '@/lib/api/sports';

import { cn } from '@/lib/utils';

type SportsGridProps = {
  sports: Sport[];

  limit?: number;

  variant?: 'card' | 'compact' | 'showcase';

  /** Showcase tiles link to enroll for that sport */
  linkable?: boolean;
};

const CARD_GRADIENTS = [
  'from-primary/20 via-primary/5 to-transparent',

  'from-brand-accent/25 via-brand-accent/5 to-transparent',

  'from-secondary/20 via-secondary/5 to-transparent',

  'from-violet-500/15 via-violet-500/5 to-transparent',

  'from-rose-500/15 via-rose-500/5 to-transparent',

  'from-sky-500/15 via-sky-500/5 to-transparent',
] as const;

const BADGE_COLORS = [
  'bg-primary text-primary-foreground',

  'bg-brand-accent text-slate-900',

  'bg-secondary text-secondary-foreground',

  'bg-violet-600 text-white',

  'bg-rose-600 text-white',

  'bg-sky-600 text-white',
] as const;

function SportVisual({
  sport,
  index,
}: {
  sport: Sport;
  index: number;
}) {
  const imageUrl = sport.imageUrl?.trim();

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        className="size-11 rounded-xl object-cover shadow-sm"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    );
  }

  const letter = sport.sportsName.trim().charAt(0).toUpperCase() || 'S';

  return (
    <div
      className={cn(
        'flex size-11 items-center justify-center rounded-xl text-lg font-bold shadow-sm',
        BADGE_COLORS[index % BADGE_COLORS.length],
      )}
    >
      {letter}
    </div>
  );
}

function SportCardContent({
  sport,

  index,

  footer,
}: {
  sport: Sport;

  index: number;

  footer?: ReactNode;
}) {
  return (
    <>
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60',

          CARD_GRADIENTS[index % CARD_GRADIENTS.length],
        )}
      />

      <div className="relative flex items-start justify-between gap-3">
        <SportVisual sport={sport} index={index} />

        {footer}
      </div>

      <h3 className="relative mt-4 font-semibold text-foreground">
        {sport.sportsName}
      </h3>
    </>
  );
}

export function SportsGrid({
  sports,

  limit,

  variant = 'card',

  linkable = false,
}: SportsGridProps) {
  const items = limit ? sports.slice(0, limit) : sports;

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground text-center text-sm">
        Sports information will be available soon.
      </p>
    );
  }

  if (variant === 'showcase') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((sport, index) => {
          const className = cn(
            'group relative flex min-h-[7.25rem] flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300',
            linkable &&
              'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md',
          );

          const inner = (
            <SportCardContent
              sport={sport}
              index={index}
              footer={
                linkable ? (
                  <ArrowUpRight className="text-muted-foreground size-4 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                ) : undefined
              }
            />
          );

          if (linkable) {
            return (
              <Link
                key={sport.sportsId}
                to="/enroll"
                search={{ sportId: sport.sportsId }}
                className={className}
              >
                {inner}
              </Link>
            );
          }

          return (
            <article key={sport.sportsId} className={className}>
              {inner}
            </article>
          );
        })}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((sport, index) => (
          <Link
            key={sport.sportsId}
            to="/enroll"
            search={{ sportId: sport.sportsId }}
            className="group block"
          >
            <article
              className={cn(
                'relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300',

                'hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg',
              )}
            >
              <SportCardContent
                sport={sport}
                index={index}
                footer={
                  <ArrowUpRight className="text-muted-foreground size-4 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                }
              />

              <p className="text-primary relative mt-1 text-xs font-medium">
                Tap to enroll →
              </p>
            </article>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((sport, index) => (
        <article
          key={sport.sportsId}
          className="group overflow-hidden rounded-2xl border border-border bg-card shadow-md transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div
            className={cn(
              'relative flex aspect-[16/10] items-end bg-gradient-to-br p-6',

              CARD_GRADIENTS[index % CARD_GRADIENTS.length],
            )}
          >
            <div className="absolute top-4 right-4">
              <SportVisual sport={sport} index={index} />
            </div>

            <h3 className="text-xl font-bold text-foreground">
              {sport.sportsName}
            </h3>
          </div>

          <div className="p-5">
            <p className="text-muted-foreground text-sm">
              Professional coaching and facilities available for{' '}
              {sport.sportsName.toLowerCase()} at MPKG Udaipur.
            </p>

            <Link
              to="/enroll"
              search={{ sportId: sport.sportsId }}
              className="text-primary mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
            >
              Enroll Now
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
