import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SportsSubCategory } from '@/lib/api/sports-sub-categories';
import type { Sport } from '@/lib/api/sports';

type SubCategoriesTableProps = {
  categories: SportsSubCategory[];
  sports: Sport[];
  editingCategoryId: number | null;
  deletingCategoryId: number | null;
  onEdit: (category: SportsSubCategory) => void;
  onDelete: (category: SportsSubCategory) => void;
};

function resolveSportName(category: SportsSubCategory, sports: Sport[]) {
  if (category.sportsName) {
    return category.sportsName;
  }

  return (
    sports.find((sport) => sport.sportsId === category.sportsId)?.sportsName ??
    '—'
  );
}

export function SubCategoriesTable({
  categories,
  sports,
  editingCategoryId,
  deletingCategoryId,
  onEdit,
  onDelete,
}: SubCategoriesTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Category</th>
            <th className="px-4 py-3 text-left font-medium">Sport</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category, index) => {
            const isEditing = editingCategoryId === category.categoryId;

            return (
              <tr
                key={category.categoryId}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{category.categoryName}</td>
                <td className="px-4 py-3">{resolveSportName(category, sports)}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      category.isActive === 1
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {category.isActive === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(category)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={deletingCategoryId === category.categoryId}
                      onClick={() => onDelete(category)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      {deletingCategoryId === category.categoryId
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
