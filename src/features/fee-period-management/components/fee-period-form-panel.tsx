import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarRange, PencilLine } from 'lucide-react';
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
import type { FeePeriod } from '@/lib/api/fee-periods';
import {
  isActiveField,
  monthsField,
  periodNameField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const feePeriodFormSchema = z.object({
  periodName: periodNameField,
  months: monthsField,
  isActive: isActiveField,
});

export type FeePeriodFormValues = z.infer<typeof feePeriodFormSchema>;

type FeePeriodFormPanelProps = {
  mode: 'create' | 'edit';
  editingFeePeriod: FeePeriod | null;
  isSubmitting: boolean;
  onSubmit: (values: FeePeriodFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function FeePeriodFormPanel({
  mode: _mode,
  editingFeePeriod,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: FeePeriodFormPanelProps) {
  const isEditMode = editingFeePeriod !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FeePeriodFormValues>({
    resolver: zodResolver(feePeriodFormSchema),
    defaultValues: {
      periodName: '',
      months: 1,
      isActive: '1',
    },
  });

  useEffect(() => {
    if (editingFeePeriod) {
      reset({
        periodName: editingFeePeriod.periodName,
        months: editingFeePeriod.months,
        isActive: editingFeePeriod.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      periodName: '',
      months: 1,
      isActive: '1',
    });
  }, [editingFeePeriod, reset]);

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <CalendarRange className="size-5" />
          )}
          {isEditMode ? 'Edit Fee Period' : 'Create Fee Period'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update period name, duration in months, or status.'
            : 'Add a billing period such as Monthly, Quarterly, or Yearly.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="periodName">Period Name</Label>
            <Input
              id="periodName"
              placeholder="e.g. Monthly, Quarterly, Yearly"
              maxLength={VALIDATION.PERIOD_NAME.MAX}
              {...register('periodName')}
            />
            {errors.periodName ? (
              <p className="text-destructive text-sm">
                {errors.periodName.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="months">Duration (Months)</Label>
            <Input
              id="months"
              type="number"
              placeholder="e.g. 3"
              min={VALIDATION.MONTHS.MIN}
              max={VALIDATION.MONTHS.MAX}
              {...register('months', { valueAsNumber: true })}
            />
            {errors.months ? (
              <p className="text-destructive text-sm">{errors.months.message}</p>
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                  ? 'Update'
                  : 'Create Fee Period'}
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
