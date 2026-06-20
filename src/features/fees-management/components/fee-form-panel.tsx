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
import type { FeePeriod } from '@/lib/api/fee-periods';
import type { SportsSubCategory } from '@/lib/api/sports-sub-categories';
import type { Sport } from '@/lib/api/sports';
import type { Fee } from '@/lib/api/fees';
import {
  amountField,
  isActiveField,
  periodIdField,
  sportsIdField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const feeFormSchema = z.object({
  periodId: periodIdField,
  sportsId: sportsIdField,
  categoryId: z.string(),
  amount: amountField,
  isActive: isActiveField,
});

export type FeeFormValues = z.infer<typeof feeFormSchema>;

type FeeFormPanelProps = {
  mode: 'create' | 'edit';
  editingFee: Fee | null;
  feePeriods: FeePeriod[];
  sports: Sport[];
  categories: SportsSubCategory[];
  isSubmitting: boolean;
  onSubmit: (values: FeeFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function FeeFormPanel({
  mode: _mode,
  editingFee,
  feePeriods,
  sports,
  categories,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: FeeFormPanelProps) {
  const isEditMode = editingFee !== null;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FeeFormValues>({
    resolver: zodResolver(feeFormSchema),
    defaultValues: {
      periodId: '',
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
        periodId: String(editingFee.periodId),
        sportsId: String(editingFee.sportsId),
        categoryId: editingFee.categoryId ? String(editingFee.categoryId) : '',
        amount: editingFee.amount,
        isActive: editingFee.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      periodId: feePeriods[0] ? String(feePeriods[0].periodId) : '',
      sportsId: sports[0] ? String(sports[0].sportsId) : '',
      categoryId: '',
      amount: '',
      isActive: '1',
    });
  }, [editingFee, feePeriods, sports, reset]);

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

  const canSubmit =
    feePeriods.length > 0 && sports.length > 0 && !isSubmitting;

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <IndianRupee className="size-5" />
          )}
          {isEditMode ? 'Edit Fee' : 'Create Fee'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update fee period, sport, sub-category, or amount.'
            : 'Set a fee amount for a sport and billing period.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="periodId">Fee Period</Label>
            <select
              id="periodId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('periodId')}
            >
              {feePeriods.length === 0 ? (
                <option value="">No fee periods available</option>
              ) : (
                feePeriods.map((period) => (
                  <option key={period.periodId} value={period.periodId}>
                    {period.periodName} ({period.months} month
                    {period.months === 1 ? '' : 's'})
                  </option>
                ))
              )}
            </select>
            {errors.periodId ? (
              <p className="text-destructive text-sm">{errors.periodId.message}</p>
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
