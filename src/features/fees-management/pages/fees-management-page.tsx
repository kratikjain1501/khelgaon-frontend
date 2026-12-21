import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  FeeFormPanel,
  type FeeFormValues,
} from '@/features/fees-management/components/fee-form-panel';
import { FeesTable } from '@/features/fees-management/components/fees-table';
import {
  useCreateFee,
  useDeleteFee,
  useFeesList,
  useUpdateFee,
} from '@/features/fees-management/hooks/use-fees';
import { useFeePeriodsList } from '@/features/fee-period-management/hooks/use-fee-periods';
import { useSportsSubCategoriesList } from '@/features/sports-sub-category-management/hooks/use-sports-sub-categories';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { Fee } from '@/lib/api/fees';

export function FeesManagementPage() {
  const { data: fees, isLoading, isError, error } = useFeesList();
  const { data: feePeriods = [], isLoading: feePeriodsLoading } =
    useFeePeriodsList();
  const { data: sports = [], isLoading: sportsLoading } = useSportsList();
  const { data: categories = [] } = useSportsSubCategoriesList();
  const createMutation = useCreateFee();
  const updateMutation = useUpdateFee();
  const deleteMutation = useDeleteFee();

  const [editingFee, setEditingFee] = useState<Fee | null>(null);
  const [deletingFeeId, setDeletingFeeId] = useState<number | null>(null);

  const isEditMode = editingFee !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const prerequisitesLoading = feePeriodsLoading || sportsLoading;

  const buildPayload = (values: FeeFormValues) => ({
    periodId: Number(values.periodId),
    sportsId: Number(values.sportsId),
    amount: values.amount.trim(),
    isActive: Number(values.isActive),
    ...(values.categoryId
      ? { categoryId: Number(values.categoryId) }
      : { categoryId: undefined }),
  });

  const handleCreate = async (values: FeeFormValues) => {
    await createMutation.mutateAsync(buildPayload(values));
  };

  const handleUpdate = async (values: FeeFormValues) => {
    if (!editingFee) {
      return;
    }

    await updateMutation.mutateAsync({
      id: editingFee.feeId,
      payload: {
        ...buildPayload(values),
        categoryId: values.categoryId ? Number(values.categoryId) : null,
      },
    });
    setEditingFee(null);
  };

  const handleEdit = (fee: Fee) => {
    setEditingFee(fee);
    scrollToCrudForm();
  };

  const handleDelete = async (fee: Fee) => {
    const confirmed = await confirmDelete({
      itemName: `Rs ${fee.amount}`,
      entityLabel: 'fee',
      description:
        'This cannot be undone. Deletion fails if the fee is linked to other records.',
    });

    if (!confirmed) {
      return;
    }

    setDeletingFeeId(fee.feeId);

    try {
      await deleteMutation.mutateAsync(fee.feeId);

      if (editingFee?.feeId === fee.feeId) {
        setEditingFee(null);
      }
    } finally {
      setDeletingFeeId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Fees</h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete fee amounts by sport and billing period.
        </p>
      </div>

      {prerequisitesLoading ? (
        <p className="text-muted-foreground text-sm">Loading prerequisites...</p>
      ) : null}

      {!prerequisitesLoading && feePeriods.length === 0 ? (
        <p className="alert-warning">
          Create at least one fee period before adding fees.
        </p>
      ) : null}

      {!prerequisitesLoading && sports.length === 0 ? (
        <p className="alert-warning">
          Create at least one sport before adding fees.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <FeeFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingFee={editingFee}
          feePeriods={feePeriods}
          sports={sports}
          categories={categories}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? () => setEditingFee(null) : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Fees</CardTitle>
            <CardDescription>
              All active fees. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading fees...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load fees'}
              </p>
            ) : null}

            {fees?.length ? (
              <FeesTable
                fees={fees}
                feePeriods={feePeriods}
                sports={sports}
                categories={categories}
                editingFeeId={editingFee?.feeId ?? null}
                deletingFeeId={deletingFeeId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && fees?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No fees found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
