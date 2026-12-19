import type { ReactNode } from 'react';
import { MemberPortalNav } from '@/features/member-portal/components/member-portal-nav';

type MemberPageHeroProps = {
  title: string;
  description: ReactNode;
  actions?: ReactNode;
};

export function MemberPageHero({
  title,
  description,
  actions,
}: MemberPageHeroProps) {
  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-8 text-white shadow-lg">
        <div
          className="pointer-events-none absolute -top-12 right-0 size-48 rounded-full bg-white/10 blur-2xl"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-widest text-emerald-100 uppercase">
              Member portal
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm text-emerald-50/95 sm:text-base">{description}</p>
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
          ) : null}
        </div>
      </div>
      <MemberPortalNav />
    </div>
  );
}