import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Sport } from '@/lib/api/sports';

type SportsTableProps = {
  sports: Sport[];
  editingSportId: number | null;
  deletingSportId: number | null;
  onEdit: (sport: Sport) => void;
  onDelete: (sport: Sport) => void;
};

export function SportsTable({
  sports,
  editingSportId,
  deletingSportId,
  onEdit,
  onDelete,
}: SportsTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Sport Name</th>
            <th className="px-4 py-3 text-left font-medium">Capacity</th>
            <th className="px-4 py-3 text-left font-medium">Registration Fee</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sports.map((sport, index) => {
            const isEditing = editingSportId === sport.sportsId;

            return (
              <tr
                key={sport.sportsId}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{sport.sportsName}</td>
                <td className="px-4 py-3">{sport.capacity}</td>
                <td className="px-4 py-3">
                  Rs {formatRegistrationFee(sport.registrationFee)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      sport.isActive === 1
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {sport.isActive === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(sport)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={deletingSportId === sport.sportsId}
                      onClick={() => onDelete(sport)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      {deletingSportId === sport.sportsId ? 'Deleting...' : 'Delete'}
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

function formatRegistrationFee(amount: string) {
  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}
