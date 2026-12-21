import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  SlotFormPanel,
  type SlotFormValues,
} from '@/features/slot-management/components/slot-form-panel';
import { SlotsTable } from '@/features/slot-management/components/slots-table';
import {
  useCreateSlot,
  useDeleteSlot,
  useSlotsList,
  useUpdateSlot,
} from '@/features/slot-management/hooks/use-slots';
import { useSportsSubCategoriesList } from '@/features/sports-sub-category-management/hooks/use-sports-sub-categories';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { Slot } from '@/lib/api/slots';

export function SlotManagementPage() {
  const { data: slots, isLoading, isError, error } = useSlotsList();
  const { data: sports = [], isLoading: sportsLoading } = useSportsList();
  const { data: categories = [] } = useSportsSubCategoriesList();
  const createMutation = useCreateSlot();
  const updateMutation = useUpdateSlot();
  const deleteMutation = useDeleteSlot();

  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);
  const [deletingSlotId, setDeletingSlotId] = useState<number | null>(null);

  const isEditMode = editingSlot !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const buildPayload = (values: SlotFormValues) => ({
    sportsId: Number(values.sportsId),
    description: values.description,
    isActive: Number(values.isActive),
    ...(values.categoryId
      ? { categoryId: Number(values.categoryId) }
      : { categoryId: undefined }),
  });

  const handleCreate = async (values: SlotFormValues) => {
    await createMutation.mutateAsync(buildPayload(values));
  };

  const handleUpdate = async (values: SlotFormValues) => {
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

  const handleEdit = (slot: Slot) => {
    setEditingSlot(slot);
    scrollToCrudForm();
  };

  const handleDelete = async (slot: Slot) => {
    const confirmed = await confirmDelete({
      itemName: slot.description,
      entityLabel: 'slot',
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
        <h1 className="ui-page-title">Slots</h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete time slots for sports.
        </p>
      </div>

      {sportsLoading ? (
        <p className="text-muted-foreground text-sm">Loading sports...</p>
      ) : null}

      {!sportsLoading && sports.length === 0 ? (
        <p className="alert-warning">
          Create at least one sport before adding slots.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <SlotFormPanel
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
            <CardTitle>Existing Slots</CardTitle>
            <CardDescription>
              All active slots. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading slots...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load slots'}
              </p>
            ) : null}

            {slots?.length ? (
              <SlotsTable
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
              <p className="text-muted-foreground text-sm">No slots found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
