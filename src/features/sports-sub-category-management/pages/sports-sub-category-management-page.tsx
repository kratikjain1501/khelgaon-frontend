import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  SubCategoryFormPanel,
  type SubCategoryFormValues,
} from '@/features/sports-sub-category-management/components/sub-category-form-panel';
import { SubCategoriesTable } from '@/features/sports-sub-category-management/components/sub-categories-table';
import {
  useCreateSportsSubCategory,
  useDeleteSportsSubCategory,
  useSportsSubCategoriesList,
  useUpdateSportsSubCategory,
} from '@/features/sports-sub-category-management/hooks/use-sports-sub-categories';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { SportsSubCategory } from '@/lib/api/sports-sub-categories';

export function SportsSubCategoryManagementPage() {
  const { data: categories, isLoading, isError, error } =
    useSportsSubCategoriesList();
  const { data: sports = [], isLoading: sportsLoading } = useSportsList();
  const createMutation = useCreateSportsSubCategory();
  const updateMutation = useUpdateSportsSubCategory();
  const deleteMutation = useDeleteSportsSubCategory();

  const [editingCategory, setEditingCategory] =
    useState<SportsSubCategory | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<number | null>(
    null,
  );

  const isEditMode = editingCategory !== null;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleCreate = async (values: SubCategoryFormValues) => {
    await createMutation.mutateAsync({
      categoryName: values.categoryName,
      sportsId: Number(values.sportsId),
      isActive: Number(values.isActive),
    });
  };

  const handleUpdate = async (values: SubCategoryFormValues) => {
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

  const handleDelete = async (category: SportsSubCategory) => {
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

  const handleEdit = (category: SportsSubCategory) => {
    setEditingCategory(category);
    scrollToCrudForm();
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">
          Sports Sub-Categories
        </h1>
        <p className="text-muted-foreground text-sm">
          Create, view, update, and delete sub-categories linked to sports.
        </p>
      </div>

      {sportsLoading ? (
        <p className="text-muted-foreground text-sm">Loading sports...</p>
      ) : null}

      {!sportsLoading && sports.length === 0 ? (
        <p className="alert-warning">
          Create at least one sport before adding sub-categories.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <SubCategoryFormPanel
          mode={isEditMode ? 'edit' : 'create'}
          editingCategory={editingCategory}
          sports={sports}
          isSubmitting={isSubmitting}
          onSubmit={isEditMode ? handleUpdate : handleCreate}
          onCancelEdit={isEditMode ? handleCancelEdit : undefined}
        />

        <Card>
          <CardHeader>
            <CardTitle>Existing Sub-Categories</CardTitle>
            <CardDescription>
              All active sub-categories. Delete removes the record when it is not linked elsewhere.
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
              <SubCategoriesTable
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
