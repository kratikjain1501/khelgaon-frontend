import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorkflowAction } from '@/lib/api/workflow-actions';

type WorkflowActionsTableProps = {
  actions: WorkflowAction[];
  editingActionId: number | null;
  readOnly?: boolean;
  deletingActionId: number | null;
  onEdit: (action: WorkflowAction) => void;
  onDelete?: (action: WorkflowAction) => void;
};

export function WorkflowActionsTable({
  actions,
  editingActionId,
  readOnly = false,
  deletingActionId,
  onEdit,
  onDelete,
}: WorkflowActionsTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">ID</th>
            <th className="px-4 py-3 text-left font-medium">Action Name</th>
            <th className="px-4 py-3 text-left font-medium">Type</th>
            {readOnly ? null : (
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {actions.map((action, index) => {
            const isEditing = editingActionId === action.id;
            const isSystem = action.isSystem === 1;

            return (
              <tr
                key={action.id}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="text-muted-foreground px-4 py-3">{action.id}</td>
                <td className="px-4 py-3 font-medium">{action.name}</td>
                <td className="px-4 py-3">
                  {isSystem ? (
                    <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-semibold">
                      System
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-xs">Custom</span>
                  )}
                </td>
                {readOnly ? null : (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(action)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                      {onDelete ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isSystem || deletingActionId === action.id}
                          onClick={() => onDelete(action)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="size-3.5" />
                          {deletingActionId === action.id
                            ? 'Deleting...'
                            : 'Delete'}
                        </Button>
                      ) : null}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
