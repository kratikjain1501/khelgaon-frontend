import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingFeeFormPanel,
  type BookingFeeFormValues,
} from '@/features/booking/management/booking-fees/components/booking-fee-form-panel';
import { BookingFeesTable } from '@/features/booking/management/booking-fees/components/booking-fees-table';
import {
  useCreateBookingFee,
  useDeleteBookingFee,
  useBookingFeesList,
  useUpdateBookingFee,
} from '@/features/booking/management/booking-fees/hooks/use-booking-fees';
import { useBookingSportsSubCategoriesList } from '@/features/booking/management/booking-sub-categories/hooks/use-booking-sub-categories';
import { useBookingSportsList } from '@/features/booking/management/booking-sports/hooks/use-booking-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { BookingFee } from '@/lib/api/booking/booking-fees';

export function BookingFeesManagementPage() {
  const { data: fees, isLoading, isError, error } = useBookingFeesList();
  const { data: sports = [], isLoading: sportsLoading } = useBookingSportsList();
  const { data: categories = [] } = useBookingSportsSubCategoriesList();
  const createMutation = useCreateBookingFee();
  const updateMutation = useUpdateBookingFee();
  const deleteMutation = useDeleteBookingFee();

  const [editingFee, setEditingFee] = useState<BookingFee | null>(null);
  const [deletingFeeId, setDeletingFeeId] = useState<number | null>(null);

  const isEditMode = editingFee !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const buildPayload = (values: BookingFeeFormValues) => ({
    sportsId: Number(values.sportsId),
    amount: values.amount.trim(),
    isActive: Number(values.isActive),
    ...(values.categoryId
      ? { categoryId: Number(values.categoryId) }
      : { categoryId: undefined }),
  });

  const handleCreate = async (values: BookingFeeFormValues) => {
    await createMutation.mutateAsync(buildPayload(values));
  };

  const handleUpdate = async (values: BookingFeeFormValues) => {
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

  const handleEdit = (fee: BookingFee) => {
    setEditingFee(fee);
    scrollToCrudForm();
  };

  const handleDelete = async (fee: BookingFee) => {
    const confirmed = await confirmDelete({
      itemName: `Rs ${fee.amount}`,
      entityLabel: 'booking fee',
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
        <h1 className="ui-page-title">Booking Fees</h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete booking fee amounts by sport and sub-category.
        </p>
      </div>

      {sportsLoading ? (
        <p className="text-muted-foreground text-sm">Loading prerequisites...</p>
      ) : null}

      {!sportsLoading && sports.length === 0 ? (
        <p className="alert-warning">
          Create at least one booking sport before adding booking fees.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <BookingFeeFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingFee={editingFee}
          sports={sports}
          categories={categories}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? () => setEditingFee(null) : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Booking Fees</CardTitle>
            <CardDescription>
              All booking fees. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading booking fees...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load booking fees'}
              </p>
            ) : null}

            {fees?.length ? (
              <BookingFeesTable
                fees={fees}
                sports={sports}
                categories={categories}
                editingFeeId={editingFee?.feeId ?? null}
                deletingFeeId={deletingFeeId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && fees?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No booking fees found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
