import type { DashboardStatusBreakdown } from '@/lib/api/dashboard';
import { themeClasses } from '@/lib/theme-classes';
import { cn } from '@/lib/utils';

const toneDotClass = {
  pending: themeClasses.statusDot.pending,
  approved: themeClasses.statusDot.approved,
  rejected: themeClasses.statusDot.rejected,
} as const;

type StatusBreakdownProps = {
  items: DashboardStatusBreakdown[];
};

export function StatusBreakdown({ items }: StatusBreakdownProps) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return (
      <p className="text-muted-foreground text-sm">No booking data available yet.</p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-muted flex h-3 overflow-hidden rounded-full">
        {items.map((item) => {
          const width = (item.count / total) * 100;

          if (width <= 0) {
            return null;
          }

          return (
            <div
              key={item.label}
              className={cn(
                'transition-all duration-500',
                toneDotClass[item.tone],
              )}
              style={{ width: `${width}%` }}
              title={`${item.label}: ${item.count}`}
            />
          );
        })}
      </div>

      <div className="grid gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="bg-card/80 flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
          >
            <div className="flex items-center gap-2">
              <span
                className={cn('size-2.5 rounded-full', toneDotClass[item.tone])}
              />
              <span className="font-medium">{item.label}</span>
            </div>
            <span className="text-muted-foreground font-semibold tabular-nums">
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
