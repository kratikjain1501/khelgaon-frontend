import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FeePeriod } from '@/lib/api/fee-periods';

type FeePeriodsTableProps = {
  feePeriods: FeePeriod[];
  editingPeriodId: number | null;
  deletingPeriodId: number | null;
  onEdit: (feePeriod: FeePeriod) => void;
  onDelete: (feePeriod: FeePeriod) => void;
};

export function FeePeriodsTable({
  feePeriods,
  editingPeriodId,
  deletingPeriodId,
  onEdit,
  onDelete,
}: FeePeriodsTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Period Name</th>
            <th className="px-4 py-3 text-left font-medium">Months</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {feePeriods.map((feePeriod, index) => {
            const isEditing = editingPeriodId === feePeriod.periodId;

            return (
              <tr
                key={feePeriod.periodId}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{feePeriod.periodName}</td>
                <td className="px-4 py-3">{feePeriod.months}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      feePeriod.isActive === 1
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {feePeriod.isActive === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(feePeriod)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={deletingPeriodId === feePeriod.periodId}
                      onClick={() => onDelete(feePeriod)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      {deletingPeriodId === feePeriod.periodId
                        ? 'Deleting...'
                        : 'Delete'}
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
