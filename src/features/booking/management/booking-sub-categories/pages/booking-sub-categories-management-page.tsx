import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingSubCategoryFormPanel,
  type BookingSubCategoryFormValues,
} from '@/features/booking/management/booking-sub-categories/components/booking-sub-category-form-panel';
import { BookingSubCategoriesTable } from '@/features/booking/management/booking-sub-categories/components/booking-sub-categories-table';
import {
  useCreateBookingSportsSubCategory,
  useDeleteBookingSportsSubCategory,
  useBookingSportsSubCategoriesList,
  useUpdateBookingSportsSubCategory,
} from '@/features/booking/management/booking-sub-categories/hooks/use-booking-sub-categories';
import { useBookingSportsList } from '@/features/booking/management/booking-sports/hooks/use-booking-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { BookingSportsSubCategory } from '@/lib/api/booking/booking-sports-sub-categories';

export function BookingSubCategoriesManagementPage() {
  const { data: categories, isLoading, isError, error } =
    useBookingSportsSubCategoriesList();
  const { data: sports = [], isLoading: sportsLoading } = useBookingSportsList();
  const createMutation = useCreateBookingSportsSubCategory();
  const updateMutation = useUpdateBookingSportsSubCategory();
  const deleteMutation = useDeleteBookingSportsSubCategory();

  const [editingCategory, setEditingCategory] =
    useState<BookingSportsSubCategory | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<number | null>(
    null,
  );

  const isEditMode = editingCategory !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleCreate = async (values: BookingSubCategoryFormValues) => {
    await createMutation.mutateAsync({
      categoryName: values.categoryName,
      sportsId: Number(values.sportsId),
      isActive: Number(values.isActive),
    });
  };

  const handleUpdate = async (values: BookingSubCategoryFormValues) => {
    if (!editingCategory) {
      return;
    }

    await updateMutation.mutateAsync({
      id: editingCategory.categoryId,
      payload: {
        categoryName: values.categoryName,
        sportsId: Number(values.sportsId),
        isActive: Number(values.isActive),
      },
    });
    setEditingCategory(null);
  };

  const handleEdit = (category: BookingSportsSubCategory) => {
    setEditingCategory(category);
    scrollToCrudForm();
  };

  const handleDelete = async (category: BookingSportsSubCategory) => {
    const confirmed = await confirmDelete({
      itemName: category.categoryName,
      entityLabel: 'sub-category',
      description:
        'This cannot be undone. Deletion fails if it is linked to other records.',
    });

    if (!confirmed) {
      return;
    }

    setDeletingCategoryId(category.categoryId);

    try {
      await deleteMutation.mutateAsync(category.categoryId);

      if (editingCategory?.categoryId === category.categoryId) {
        setEditingCategory(null);
      }
    } finally {
      setDeletingCategoryId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">
          Booking Sub-Categories
        </h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete sub-categories linked to booking sports.
        </p>
      </div>

      {sportsLoading ? (
        <p className="text-muted-foreground text-sm">Loading booking sports...</p>
      ) : null}

      {!sportsLoading && sports.length === 0 ? (
        <p className="alert-warning">
          Create at least one booking sport before adding sub-categories.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <BookingSubCategoryFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingCategory={editingCategory}
          sports={sports}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? () => setEditingCategory(null) : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Sub-Categories</CardTitle>
            <CardDescription>
              All booking sub-categories. Delete removes the record when it is not linked elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">
                Loading sub-categories...
              </p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error
                  ? error.message
                  : 'Failed to load sub-categories'}
              </p>
            ) : null}

            {categories?.length ? (
              <BookingSubCategoriesTable
                categories={categories}
                sports={sports}
                editingCategoryId={editingCategory?.categoryId ?? null}
                deletingCategoryId={deletingCategoryId}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : null}

            {!isLoading && !isError && categories?.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No sub-categories found.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
