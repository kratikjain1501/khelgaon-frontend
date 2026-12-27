import { usePublicSports } from '@/features/public/hooks/use-public-data';
import { cn } from '@/lib/utils';

type SiteContentSportFilterProps = {
  value: number | null;
  onChange: (sportsId: number | null) => void;
  className?: string;
};

export function SiteContentSportFilter({
  value,
  onChange,
  className,
}: SiteContentSportFilterProps) {
  const { data: sports = [], isLoading } = usePublicSports();

  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="text-muted-foreground text-sm font-medium">
        Filter by sport
      </p>
      <select
        className="border-input bg-background focus-visible:ring-ring h-10 w-full max-w-xs rounded-lg border px-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
        value={value ?? ''}
        disabled={isLoading}
        onChange={(event) => {
          const next = event.target.value;
          onChange(next ? Number(next) : null);
        }}
      >
        <option value="">All sports</option>
        {sports.map((sport) => (
          <option key={sport.sportsId} value={sport.sportsId}>
            {sport.sportsName}
          </option>
        ))}
      </select>
    </div>
  );
}