import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingSlotFormPanel,
  bookingSlotFormValuesToApiTimes,
  type BookingSlotFormValues,
} from '@/features/booking/management/booking-slots/components/booking-slot-form-panel';
import { BookingSlotsTable } from '@/features/booking/management/booking-slots/components/booking-slots-table';
import {
  useCreateBookingSlot,
  useDeleteBookingSlot,
  useBookingSlotsList,
  useUpdateBookingSlot,
} from '@/features/booking/management/booking-slots/hooks/use-booking-slots';
import { useBookingSportsSubCategoriesList } from '@/features/booking/management/booking-sub-categories/hooks/use-booking-sub-categories';
import { useBookingSportsList } from '@/features/booking/management/booking-sports/hooks/use-booking-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { BookingSlot } from '@/lib/api/booking/booking-slots';

export function BookingSlotsManagementPage() {
  const { data: slots, isLoading, isError, error } = useBookingSlotsList();
  const { data: sports = [], isLoading: sportsLoading } = useBookingSportsList();
  const { data: categories = [] } = useBookingSportsSubCategoriesList();
  const createMutation = useCreateBookingSlot();
  const updateMutation = useUpdateBookingSlot();
  const deleteMutation = useDeleteBookingSlot();

  const [editingSlot, setEditingSlot] = useState<BookingSlot | null>(null);
  const [deletingSlotId, setDeletingSlotId] = useState<number | null>(null);

  const isEditMode = editingSlot !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const buildPayload = (values: BookingSlotFormValues) => {
    const { startTime, endTime } = bookingSlotFormValuesToApiTimes(values);

    return {
      sportsId: Number(values.sportsId),
      description: values.description,
      startTime,
      endTime,
      isActive: Number(values.isActive),
      ...(values.categoryId
        ? { categoryId: Number(values.categoryId) }
        : { categoryId: undefined }),
    };
  };

  const handleCreate = async (values: BookingSlotFormValues) => {
    await createMutation.mutateAsync(buildPayload(values));
  };

  const handleUpdate = async (values: BookingSlotFormValues) => {
    if (!editingSlot) {
      return;
    }

    await updateMutation.mutateAsync({
      id: editingSlot.slotId,
      payload: {
        ...buildPayload(values),
        categoryId: values.categoryId ? Number(values.categoryId) : null,
      },
    });
    setEditingSlot(null);
  };

  const handleEdit = (slot: BookingSlot) => {
    setEditingSlot(slot);
    scrollToCrudForm();
  };

  const handleDelete = async (slot: BookingSlot) => {
    const confirmed = await confirmDelete({
      itemName: slot.description,
      entityLabel: 'booking slot',
      description:
        'This cannot be undone. Deletion fails if the slot is linked to other records.',
    });

    if (!confirmed) {
      return;
    }

    setDeletingSlotId(slot.slotId);

    try {
      await deleteMutation.mutateAsync(slot.slotId);

      if (editingSlot?.slotId === slot.slotId) {
        setEditingSlot(null);
      }
    } finally {
      setDeletingSlotId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Booking Slots</h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete time slots for booking sports.
        </p>
      </div>

      {sportsLoading ? (
        <p className="text-muted-foreground text-sm">Loading booking sports...</p>
      ) : null}

      {!sportsLoading && sports.length === 0 ? (
        <p className="alert-warning">
          Create at least one booking sport before adding slots.
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(300px,400px)_minmax(0,1fr)]">
        <BookingSlotFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingSlot={editingSlot}
          sports={sports}
          categories={categories}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? () => setEditingSlot(null) : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Booking Slots</CardTitle>
            <CardDescription>
              All booking slots. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading booking slots...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load booking slots'}
              </p>
            ) : null}

            {slots?.length ? (
              <BookingSlotsTable
                slots={slots}
                sports={sports}
                categories={categories}
                editingSlotId={editingSlot?.slotId ?? null}
                deletingSlotId={deletingSlotId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && slots?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No booking slots found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
