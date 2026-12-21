import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SportsSubCategory } from '@/lib/api/sports-sub-categories';
import type { Sport } from '@/lib/api/sports';
import type { Slot } from '@/lib/api/slots';

type SlotsTableProps = {
  slots: Slot[];
  sports: Sport[];
  categories: SportsSubCategory[];
  editingSlotId: number | null;
  deletingSlotId: number | null;
  onEdit: (slot: Slot) => void;
  onDelete: (slot: Slot) => void;
};

function resolveSportName(slot: Slot, sports: Sport[]) {
  return (
    slot.sportsName ??
    sports.find((sport) => sport.sportsId === slot.sportsId)?.sportsName ??
    '—'
  );
}

function resolveCategoryName(slot: Slot, categories: SportsSubCategory[]) {
  if (!slot.categoryId) {
    return '—';
  }

  return (
    slot.categoryName ??
    categories.find((category) => category.categoryId === slot.categoryId)
      ?.categoryName ??
    '—'
  );
}

export function SlotsTable({
  slots,
  sports,
  categories,
  editingSlotId,
  deletingSlotId,
  onEdit,
  onDelete,
}: SlotsTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Description</th>
            <th className="px-4 py-3 text-left font-medium">Sport</th>
            <th className="px-4 py-3 text-left font-medium">Sub-Category</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {slots.map((slot, index) => {
            const isEditing = editingSlotId === slot.slotId;

            return (
              <tr
                key={slot.slotId}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{slot.description}</td>
                <td className="px-4 py-3">{resolveSportName(slot, sports)}</td>
                <td className="px-4 py-3">
                  {resolveCategoryName(slot, categories)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      slot.isActive === 1
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {slot.isActive === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(slot)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={deletingSlotId === slot.slotId}
                      onClick={() => onDelete(slot)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      {deletingSlotId === slot.slotId ? 'Deleting...' : 'Delete'}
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
