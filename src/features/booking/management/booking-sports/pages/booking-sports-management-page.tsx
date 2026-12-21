import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingSportFormPanel,
  type BookingSportFormValues,
} from '@/features/booking/management/booking-sports/components/booking-sport-form-panel';
import { BookingSportsTable } from '@/features/booking/management/booking-sports/components/booking-sports-table';
import {
  useCreateBookingSport,
  useDeleteBookingSport,
  useBookingSportsList,
  useUpdateBookingSport,
} from '@/features/booking/management/booking-sports/hooks/use-booking-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { BookingSport } from '@/lib/api/booking/booking-sports';

export function BookingSportsManagementPage() {
  const { data: sports, isLoading, isError, error } = useBookingSportsList();
  const createSportMutation = useCreateBookingSport();
  const updateSportMutation = useUpdateBookingSport();
  const deleteSportMutation = useDeleteBookingSport();

  const [editingSport, setEditingSport] = useState<BookingSport | null>(null);
  const [deletingSportId, setDeletingSportId] = useState<number | null>(null);

  const isEditMode = editingSport !== null;
  const isSubmitting =
    createSportMutation.isPending || updateSportMutation.isPending;

  const handleCreate = async (values: BookingSportFormValues) => {
    await createSportMutation.mutateAsync({
      sportsName: values.sportsName,
      isActive: Number(values.isActive),
    });
  };

  const handleUpdate = async (values: BookingSportFormValues) => {
    if (!editingSport) {
      return;
    }

    await updateSportMutation.mutateAsync({
      id: editingSport.sportsId,
      payload: {
        sportsName: values.sportsName,
        isActive: Number(values.isActive),
      },
    });
    setEditingSport(null);
  };

  const handleEdit = (sport: BookingSport) => {
    setEditingSport(sport);
    scrollToCrudForm();
  };

  const handleDelete = async (sport: BookingSport) => {
    const confirmed = await confirmDelete({
      itemName: sport.sportsName,
      entityLabel: 'booking sport',
      description:
        'This cannot be undone. Deletion fails if the sport is linked to other records.',
    });

    if (!confirmed) {
      return;
    }

    setDeletingSportId(sport.sportsId);

    try {
      await deleteSportMutation.mutateAsync(sport.sportsId);

      if (editingSport?.sportsId === sport.sportsId) {
        setEditingSport(null);
      }
    } finally {
      setDeletingSportId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Booking Sports</h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete sports available for facility bookings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <BookingSportFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingSport={editingSport}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? () => setEditingSport(null) : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Booking Sports</CardTitle>
            <CardDescription>
              All booking sports. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading booking sports...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load booking sports'}
              </p>
            ) : null}

            {sports?.length ? (
              <BookingSportsTable
                sports={sports}
                editingSportId={editingSport?.sportsId ?? null}
                deletingSportId={deletingSportId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && sports?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No booking sports found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
