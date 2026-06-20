import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, PencilLine } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BookingSportsSubCategory } from '@/lib/api/booking/booking-sports-sub-categories';
import type { BookingSport } from '@/lib/api/booking/booking-sports';
import {
  categoryNameField,
  isActiveField,
  sportsIdField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const subCategoryFormSchema = z.object({
  categoryName: categoryNameField,
  sportsId: sportsIdField,
  isActive: isActiveField,
});

export type BookingSubCategoryFormValues = z.infer<typeof subCategoryFormSchema>;

type BookingSubCategoryFormPanelProps = {
  mode: 'create' | 'edit';
  editingCategory: BookingSportsSubCategory | null;
  sports: BookingSport[];
  isSubmitting: boolean;
  onSubmit: (values: BookingSubCategoryFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function BookingSubCategoryFormPanel({
  mode: _mode,
  editingCategory,
  sports,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: BookingSubCategoryFormPanelProps) {
  const isEditMode = editingCategory !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingSubCategoryFormValues>({
    resolver: zodResolver(subCategoryFormSchema),
    defaultValues: {
      categoryName: '',
      sportsId: '',
      isActive: '1',
    },
  });

  useEffect(() => {
    if (editingCategory) {
      reset({
        categoryName: editingCategory.categoryName,
        sportsId: String(editingCategory.sportsId),
        isActive: editingCategory.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      categoryName: '',
      sportsId: sports[0] ? String(sports[0].sportsId) : '',
      isActive: '1',
    });
  }, [editingCategory, sports, reset]);

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <Layers className="size-5" />
          )}
          {isEditMode ? 'Edit Sub-Category' : 'Create Sub-Category'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update sub-category name, parent booking sport, or status.'
            : 'Add a sub-category under an existing booking sport.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="categoryName">Category Name</Label>
            <Input
              id="categoryName"
              placeholder="e.g. Beginner, Advanced"
              maxLength={VALIDATION.CATEGORY_NAME.MAX}
              {...register('categoryName')}
            />
            {errors.categoryName ? (
              <p className="text-destructive text-sm">
                {errors.categoryName.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sportsId">Booking Sport</Label>
            <select
              id="sportsId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('sportsId')}
            >
              {sports.length === 0 ? (
                <option value="">No booking sports available</option>
              ) : (
                sports.map((sport) => (
                  <option key={sport.sportsId} value={sport.sportsId}>
                    {sport.sportsName}
                  </option>
                ))
              )}
            </select>
            {errors.sportsId ? (
              <p className="text-destructive text-sm">{errors.sportsId.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="isActive">Status</Label>
            <select
              id="isActive"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('isActive')}
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSubmitting || sports.length === 0}>
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                  ? 'Update'
                  : 'Create Sub-Category'}
            </Button>

            {isEditMode && onCancelEdit ? (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
