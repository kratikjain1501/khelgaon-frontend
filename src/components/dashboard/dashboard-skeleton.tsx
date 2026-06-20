import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function StatCardSkeleton() {
  return (
    <div className="bg-muted/60 h-[118px] animate-pulse rounded-2xl border shadow-sm" />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="bg-muted/60 h-24 animate-pulse rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="bg-muted h-5 w-40 animate-pulse rounded" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="bg-muted/60 h-14 animate-pulse rounded-xl"
              />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="bg-muted h-5 w-32 animate-pulse rounded" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="bg-muted/60 h-10 animate-pulse rounded-lg"
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
