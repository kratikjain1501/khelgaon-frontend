import { Button } from '@/components/ui/button';
import type { PaginatedMeta } from '@/lib/api/enrollment';

type EnrollmentsPaginationProps = {
  meta: PaginatedMeta;
  onPageChange: (page: number) => void;
};

export function EnrollmentsPagination({
  meta,
  onPageChange,
}: EnrollmentsPaginationProps) {
  if (!meta) {
    return null;
  }

  const { page, limit, total, totalPages } = meta;

  if (total === 0) {
    return null;
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted-foreground text-sm">
        Showing {start}–{end} of {total} enrollments
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="text-sm font-medium">
          Page {page} of {totalPages || 1}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
