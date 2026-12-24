import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type StatCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  gradientClass: string;
  className?: string;
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  gradientClass,
  className,
}: StatCardProps) {
  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-2xl p-5 text-white shadow-lg transition-transform hover:-translate-y-0.5',
        gradientClass,
        className,
      )}
    >
      <div className="absolute -top-6 -right-6 size-24 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -left-4 size-20 rounded-full bg-white/5" />
      <div className="relative flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-white/85">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight break-words sm:text-3xl">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-white/75">{subtitle}</p>
          ) : null}
        </div>
        <div className="rounded-xl bg-white/20 p-2.5 backdrop-blur-sm">
          <Icon className="size-5" />
        </div>
      </div>
    </article>
  );
}
