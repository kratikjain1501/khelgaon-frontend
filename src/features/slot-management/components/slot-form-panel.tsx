import { zodResolver } from '@hookform/resolvers/zod';
import { Clock, PencilLine } from 'lucide-react';
import { useEffect, useMemo } from 'react';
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
import type { SportsSubCategory } from '@/lib/api/sports-sub-categories';
import type { Sport } from '@/lib/api/sports';
import type { Slot } from '@/lib/api/slots';
import {
  isActiveField,
  slotDescriptionField,
  sportsIdField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const slotFormSchema = z.object({
  description: slotDescriptionField,
  sportsId: sportsIdField,
  categoryId: z.string(),
  isActive: isActiveField,
});

export type SlotFormValues = z.infer<typeof slotFormSchema>;

type SlotFormPanelProps = {
  mode: 'create' | 'edit';
  editingSlot: Slot | null;
  sports: Sport[];
  categories: SportsSubCategory[];
  isSubmitting: boolean;
  onSubmit: (values: SlotFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function SlotFormPanel({
  mode: _mode,
  editingSlot,
  sports,
  categories,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: SlotFormPanelProps) {
  const isEditMode = editingSlot !== null;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SlotFormValues>({
    resolver: zodResolver(slotFormSchema),
    defaultValues: {
      description: '',
      sportsId: '',
      categoryId: '',
      isActive: '1',
    },
  });

  const selectedSportsId = watch('sportsId');
  const selectedCategoryId = watch('categoryId');

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (category) => String(category.sportsId) === selectedSportsId,
      ),
    [categories, selectedSportsId],
  );

  useEffect(() => {
    if (editingSlot) {
      reset({
        description: editingSlot.description,
        sportsId: String(editingSlot.sportsId),
        categoryId: editingSlot.categoryId ? String(editingSlot.categoryId) : '',
        isActive: editingSlot.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      description: '',
      sportsId: sports[0] ? String(sports[0].sportsId) : '',
      categoryId: '',
      isActive: '1',
    });
  }, [editingSlot, sports, reset]);

  useEffect(() => {
    if (
      selectedCategoryId &&
      !filteredCategories.some(
        (category) => String(category.categoryId) === selectedCategoryId,
      )
    ) {
      setValue('categoryId', '');
    }
  }, [filteredCategories, selectedCategoryId, setValue]);

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <Clock className="size-5" />
          )}
          {isEditMode ? 'Edit Slot' : 'Create Slot'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update slot timing, sport, or sub-category.'
            : 'Add a time slot for a sport or sub-category.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g. 6:00 AM - 7:00 AM"
              maxLength={VALIDATION.SLOT_DESCRIPTION.MAX}
              {...register('description')}
            />
            {errors.description ? (
              <p className="text-destructive text-sm">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sportsId">Sport</Label>
            <select
              id="sportsId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('sportsId')}
            >
              {sports.length === 0 ? (
                <option value="">No sports available</option>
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
            <Label htmlFor="categoryId">Sub-Category (optional)</Label>
            <select
              id="categoryId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('categoryId')}
            >
              <option value="">None</option>
              {filteredCategories.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>
                  {category.categoryName}
                </option>
              ))}
            </select>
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
                  : 'Create Slot'}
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
