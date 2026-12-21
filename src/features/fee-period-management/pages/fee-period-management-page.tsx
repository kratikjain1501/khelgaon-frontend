import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  FeePeriodFormPanel,
  type FeePeriodFormValues,
} from '@/features/fee-period-management/components/fee-period-form-panel';
import { FeePeriodsTable } from '@/features/fee-period-management/components/fee-periods-table';
import {
  useCreateFeePeriod,
  useDeleteFeePeriod,
  useFeePeriodsList,
  useUpdateFeePeriod,
} from '@/features/fee-period-management/hooks/use-fee-periods';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { FeePeriod } from '@/lib/api/fee-periods';

export function FeePeriodManagementPage() {
  const {
    data: feePeriods,
    isLoading,
    isError,
    error,
  } = useFeePeriodsList();
  const createFeePeriodMutation = useCreateFeePeriod();
  const updateFeePeriodMutation = useUpdateFeePeriod();
  const deleteFeePeriodMutation = useDeleteFeePeriod();

  const [editingFeePeriod, setEditingFeePeriod] = useState<FeePeriod | null>(
    null,
  );
  const [deletingPeriodId, setDeletingPeriodId] = useState<number | null>(null);

  const isEditMode = editingFeePeriod !== null;
  const isSubmitting =
    createFeePeriodMutation.isPending || updateFeePeriodMutation.isPending;

  const handleCreate = async (values: FeePeriodFormValues) => {
    await createFeePeriodMutation.mutateAsync({
      periodName: values.periodName,
      months: values.months,
      isActive: Number(values.isActive),
    });
  };

  const handleUpdate = async (values: FeePeriodFormValues) => {
    if (!editingFeePeriod) {
      return;
    }

    await updateFeePeriodMutation.mutateAsync({
      id: editingFeePeriod.periodId,
      payload: {
        periodName: values.periodName,
        months: values.months,
        isActive: Number(values.isActive),
      },
    });
    setEditingFeePeriod(null);
  };

  const handleDelete = async (feePeriod: FeePeriod) => {
    const confirmed = await confirmDelete({
      itemName: feePeriod.periodName,
      entityLabel: 'fee period',
      description:
        'This cannot be undone. Deletion fails if the period is linked to other records.',
    });

    if (!confirmed) {
      return;
    }

    setDeletingPeriodId(feePeriod.periodId);

    try {
      await deleteFeePeriodMutation.mutateAsync(feePeriod.periodId);

      if (editingFeePeriod?.periodId === feePeriod.periodId) {
        setEditingFeePeriod(null);
      }
    } finally {
      setDeletingPeriodId(null);
    }
  };

  const handleEdit = (feePeriod: FeePeriod) => {
    setEditingFeePeriod(feePeriod);
    scrollToCrudForm();
  };

  const handleCancelEdit = () => {
    setEditingFeePeriod(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Fee Periods</h1>
        <p className="text-muted-foreground text-sm">
          Manage billing periods used for membership and sports fees.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <FeePeriodFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingFeePeriod={editingFeePeriod}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? handleCancelEdit : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Fee Periods</CardTitle>
            <CardDescription>
              All active fee periods. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">
                Loading fee periods...
              </p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error
                  ? error.message
                  : 'Failed to load fee periods'}
              </p>
            ) : null}

            {feePeriods?.length ? (
              <FeePeriodsTable
                feePeriods={feePeriods}
                editingPeriodId={editingFeePeriod?.periodId ?? null}
                deletingPeriodId={deletingPeriodId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && feePeriods?.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No fee periods found.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
