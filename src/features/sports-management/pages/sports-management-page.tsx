import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin-page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  SportFormPanel,
  type SportFormValues,
} from '@/features/sports-management/components/sport-form-panel';
import { SportsTable } from '@/features/sports-management/components/sports-table';
import {
  useCreateSport,
  useDeleteSport,
  useSportsList,
  useUpdateSport,
} from '@/features/sports-management/hooks/use-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import { uiConfig } from '@/styles/ui-config';
import type { Sport } from '@/lib/api/sports';

export function SportsManagementPage() {
  const { data: sports, isLoading, isError, error } = useSportsList();
  const createSportMutation = useCreateSport();
  const updateSportMutation = useUpdateSport();
  const deleteSportMutation = useDeleteSport();

  const [editingSport, setEditingSport] = useState<Sport | null>(null);
  const [deletingSportId, setDeletingSportId] = useState<number | null>(null);

  const isEditMode = editingSport !== null;
  const isSubmitting =
    createSportMutation.isPending || updateSportMutation.isPending;

  const handleCreate = async (values: SportFormValues) => {
    await createSportMutation.mutateAsync({
      sportsName: values.sportsName,
      capacity: values.capacity,
      registrationFee: values.registrationFee.trim(),
      imageUrl: values.imageUrl?.trim() || undefined,
      isActive: Number(values.isActive),
    });
  };

  const handleUpdate = async (values: SportFormValues) => {
    if (!editingSport) {
      return;
    }

    await updateSportMutation.mutateAsync({
      id: editingSport.sportsId,
      payload: {
        sportsName: values.sportsName,
        capacity: values.capacity,
        registrationFee: values.registrationFee.trim(),
        imageUrl: values.imageUrl?.trim() || null,
        isActive: Number(values.isActive),
      },
    });
    setEditingSport(null);
  };

  const handleDelete = async (sport: Sport) => {
    const confirmed = await confirmDelete({
      itemName: sport.sportsName,
      entityLabel: 'sport',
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

  const handleEdit = (sport: Sport) => {
    setEditingSport(sport);
    scrollToCrudForm();
  };

  const handleCancelEdit = () => {
    setEditingSport(null);
  };

  return (
    <div className={uiConfig.admin.page}>
      <AdminPageHeader
        title="Sports"
        description="Create, view, update, and delete sports offered at Khelgaon."
      />

      <div className={uiConfig.admin.crudGrid}>
        <SportFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingSport={editingSport}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? handleCancelEdit : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Sports</CardTitle>
            <CardDescription>
              All active sports. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading sports...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load sports'}
              </p>
            ) : null}

            {sports?.length ? (
              <SportsTable
                sports={sports}
                editingSportId={editingSport?.sportsId ?? null}
                deletingSportId={deletingSportId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && sports?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No sports found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
