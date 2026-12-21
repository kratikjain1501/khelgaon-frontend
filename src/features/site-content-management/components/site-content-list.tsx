import { Pencil, Trash2 } from 'lucide-react';
import { ContentImage } from '@/components/site-content/content-image';
import { Button } from '@/components/ui/button';
import type { ManagedSiteContentItem } from '@/lib/api/site-content';
import { formatDate } from '@/lib/format/date';
import { cn } from '@/lib/utils';

type SiteContentListProps = {
  items: ManagedSiteContentItem[];
  editingItemId: number | null;
  deletingItemId: number | null;
  onEdit: (item: ManagedSiteContentItem) => void;
  onDelete: (item: ManagedSiteContentItem) => void;
};

export function SiteContentList({
  items,
  editingItemId,
  deletingItemId,
  onEdit,
  onDelete,
}: SiteContentListProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {items.map((item) => {
        const isVisible = item.isActive === 1;
        const isDeleting = deletingItemId === item.contentId;

        return (
          <li
            key={item.contentId}
            className={cn(
              'flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs',
              editingItemId === item.contentId &&
                'border-primary ring-primary/40 ring-2',
            )}
          >
            <div className="relative">
              <ContentImage
                src={item.imageUrl}
                alt={item.title}
                type={item.contentType}
                className="aspect-[16/10] w-full"
              />
              <span
                className={cn(
                  'absolute top-3 left-3 shadow-sm',
                  isVisible ? 'badge-success' : 'badge-neutral',
                )}
              >
                {isVisible ? 'On website' : 'Hidden'}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
              <h3 className="text-foreground leading-snug font-semibold break-words">
                {item.title}
              </h3>
              <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed break-words">
                {item.description}
              </p>
              <p className="text-muted-foreground mt-auto pt-1 text-xs">
                Added on {formatDate(item.createdOn)}
              </p>

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onEdit(item)}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isDeleting}
                  onClick={() => onDelete(item)}
                  className="flex-1 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="size-3.5" />
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
