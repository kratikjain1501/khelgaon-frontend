import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee, PencilLine } from 'lucide-react';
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
import type { BookingFee } from '@/lib/api/booking/booking-fees';
import type { BookingSportsSubCategory } from '@/lib/api/booking/booking-sports-sub-categories';
import type { BookingSport } from '@/lib/api/booking/booking-sports';
import {
  amountField,
  isActiveField,
  sportsIdField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const feeFormSchema = z.object({
  sportsId: sportsIdField,
  categoryId: z.string(),
  amount: amountField,
  isActive: isActiveField,
});

export type BookingFeeFormValues = z.infer<typeof feeFormSchema>;

type BookingFeeFormPanelProps = {
  mode: 'create' | 'edit';
  editingFee: BookingFee | null;
  sports: BookingSport[];
  categories: BookingSportsSubCategory[];
  isSubmitting: boolean;
  onSubmit: (values: BookingFeeFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function BookingFeeFormPanel({
  mode: _mode,
  editingFee,
  sports,
  categories,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: BookingFeeFormPanelProps) {
  const isEditMode = editingFee !== null;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFeeFormValues>({
    resolver: zodResolver(feeFormSchema),
    defaultValues: {
      sportsId: '',
      categoryId: '',
      amount: '',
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
    if (editingFee) {
      reset({
        sportsId: String(editingFee.sportsId),
        categoryId: editingFee.categoryId ? String(editingFee.categoryId) : '',
        amount: editingFee.amount,
        isActive: editingFee.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      sportsId: sports[0] ? String(sports[0].sportsId) : '',
      categoryId: '',
      amount: '',
      isActive: '1',
    });
  }, [editingFee, sports, reset]);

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

  const canSubmit = sports.length > 0 && !isSubmitting;

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <IndianRupee className="size-5" />
          )}
          {isEditMode ? 'Edit Booking Fee' : 'Create Booking Fee'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update booking sport, sub-category, or amount.'
            : 'Set a booking fee amount for a sport and optional sub-category.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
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
            <Label htmlFor="amount">Amount (Rs)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 1500.00"
              {...register('amount')}
            />
            {errors.amount ? (
              <p className="text-destructive text-sm">{errors.amount.message}</p>
            ) : null}
            <p className="text-muted-foreground text-xs">
              Between Rs {VALIDATION.AMOUNT.MIN} and Rs{' '}
              {VALIDATION.AMOUNT.MAX.toLocaleString('en-IN')}
            </p>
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
            <Button type="submit" disabled={!canSubmit}>
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                  ? 'Update'
                  : 'Create Fee'}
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
