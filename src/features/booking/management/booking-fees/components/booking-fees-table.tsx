import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BookingFee } from '@/lib/api/booking/booking-fees';
import type { BookingSportsSubCategory } from '@/lib/api/booking/booking-sports-sub-categories';
import type { BookingSport } from '@/lib/api/booking/booking-sports';

type BookingFeesTableProps = {
  fees: BookingFee[];
  sports: BookingSport[];
  categories: BookingSportsSubCategory[];
  editingFeeId: number | null;
  deletingFeeId: number | null;
  onEdit: (fee: BookingFee) => void;
  onDelete: (fee: BookingFee) => void;
};

function resolveSportName(fee: BookingFee, sports: BookingSport[]) {
  return (
    fee.sportsName ??
    sports.find((sport) => sport.sportsId === fee.sportsId)?.sportsName ??
    '—'
  );
}

function resolveCategoryName(
  fee: BookingFee,
  categories: BookingSportsSubCategory[],
) {
  if (!fee.categoryId) {
    return '—';
  }

  return (
    fee.categoryName ??
    categories.find((category) => category.categoryId === fee.categoryId)
      ?.categoryName ??
    '—'
  );
}

function formatAmount(amount: string) {
  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
}

export function BookingFeesTable({
  fees,
  sports,
  categories,
  editingFeeId,
  deletingFeeId,
  onEdit,
  onDelete,
}: BookingFeesTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Booking Sport</th>
            <th className="px-4 py-3 text-left font-medium">Sub-Category</th>
            <th className="px-4 py-3 text-left font-medium">Amount</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {fees.map((fee, index) => {
            const isEditing = editingFeeId === fee.feeId;

            return (
              <tr
                key={fee.feeId}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3">{resolveSportName(fee, sports)}</td>
                <td className="px-4 py-3">
                  {resolveCategoryName(fee, categories)}
                </td>
                <td className="px-4 py-3 font-medium">
                  Rs {formatAmount(fee.amount)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      fee.isActive === 1
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {fee.isActive === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(fee)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={deletingFeeId === fee.feeId}
                      onClick={() => onDelete(fee)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      {deletingFeeId === fee.feeId ? 'Deleting...' : 'Delete'}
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
