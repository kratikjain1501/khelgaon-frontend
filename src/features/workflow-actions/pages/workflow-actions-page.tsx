import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  WorkflowActionFormPanel,
  type WorkflowActionFormValues,
} from '@/features/workflow-actions/components/workflow-action-form-panel';
import { WorkflowActionsTable } from '@/features/workflow-actions/components/workflow-actions-table';
import {
  useCreateWorkflowAction,
  useDeleteWorkflowAction,
  useUpdateWorkflowAction,
  useWorkflowActionsList,
} from '@/features/workflow-actions/hooks/use-workflow-actions';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { WorkflowAction } from '@/lib/api/workflow-actions';
import { INITIAL_PHASE_LOCK_MASTER_DATA } from '@/lib/config/initial-phase';

export function WorkflowActionsPage() {
  const { data: actions, isLoading, isError, error } = useWorkflowActionsList();
  const createMutation = useCreateWorkflowAction();
  const updateMutation = useUpdateWorkflowAction();
  const deleteMutation = useDeleteWorkflowAction();

  const [editingAction, setEditingAction] = useState<WorkflowAction | null>(null);
  const [deletingActionId, setDeletingActionId] = useState<number | null>(null);

  const isEditMode = editingAction !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleEdit = (action: WorkflowAction) => {
    setEditingAction(action);
    scrollToCrudForm();
  };

  const handleCreate = async (values: WorkflowActionFormValues) => {
    await createMutation.mutateAsync({
      name: values.name,
    });
  };

  const handleUpdate = async (values: WorkflowActionFormValues) => {
    if (!editingAction) {
      return;
    }

    await updateMutation.mutateAsync({
      id: editingAction.id,
      payload: { name: values.name },
    });
    setEditingAction(null);
  };

  const handleDelete = async (action: WorkflowAction) => {
    const confirmed = await confirmDelete({
      itemName: action.name,
      entityLabel: 'workflow action',
    });

    if (!confirmed) {
      return;
    }

    setDeletingActionId(action.id);

    try {
      await deleteMutation.mutateAsync(action.id);

      if (editingAction?.id === action.id) {
        setEditingAction(null);
      }
    } finally {
      setDeletingActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Workflow Actions</h1>
        <p className="text-muted-foreground text-sm">
          {INITIAL_PHASE_LOCK_MASTER_DATA
            ? 'Initial phase: workflow actions are seeded and cannot be added or removed.'
            : 'Manage booking workflow action names such as Created, Confirmed, and Cancelled.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {INITIAL_PHASE_LOCK_MASTER_DATA ? (
          <Card>
            <CardHeader>
              <CardTitle>Workflow locked</CardTitle>
              <CardDescription>
                Booking workflow actions are fixed for the initial phase.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <WorkflowActionFormPanel
            mode={isEditMode ? 'edit' : 'create'}
            editingAction={editingAction}
            isSubmitting={isSubmitting}
            onSubmit={isEditMode ? handleUpdate : handleCreate}
            onCancelEdit={isEditMode ? () => setEditingAction(null) : undefined}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle>Existing Workflow Actions</CardTitle>
            <CardDescription>
              All workflow actions available for booking status tracking.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">
                Loading workflow actions...
              </p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error
                  ? error.message
                  : 'Failed to load workflow actions'}
              </p>
            ) : null}

            {actions?.length ? (
              <WorkflowActionsTable
                actions={actions}
                editingActionId={editingAction?.id ?? null}
                deletingActionId={deletingActionId}
                onEdit={handleEdit}
                readOnly={INITIAL_PHASE_LOCK_MASTER_DATA}
                onDelete={
                  INITIAL_PHASE_LOCK_MASTER_DATA ? undefined : handleDelete
                }
              />
            ) : null}

            {!isLoading && !isError && actions?.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No workflow actions found.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
