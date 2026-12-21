import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { StudentEnrollmentRecord } from '@/lib/api/enrollment';
import { formatDate } from '@/lib/format/date';

const reasonSchema = z
  .string()
  .trim()
  .min(5, 'Reason must be at least 5 characters')
  .max(500, 'Reason must be at most 500 characters');

const extendEndDateSchema = z
  .object({
    extendDays: z.string().trim(),
    endDate: z.string().trim(),
    reason: reasonSchema,
  })
  .superRefine((data, ctx) => {
    const hasDays = /^\d+$/.test(data.extendDays) && Number(data.extendDays) > 0;
    const hasDate = data.endDate.length > 0;

    if (!hasDays && !hasDate) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter extension days or select a new end date',
        path: ['extendDays'],
      });
    }

    if (data.extendDays && !hasDays && data.extendDays.length > 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid number of days',
        path: ['extendDays'],
      });
    }
  });

export type ExtendEndDateFormValues = z.infer<typeof extendEndDateSchema>;

type ExtendEnrollmentDialogProps = {
  enrollment: StudentEnrollmentRecord | null;
  open: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: {
    reason: string;
    endDate?: string;
    extendDays?: number;
  }) => void;
};

function getNextDay(dateValue: string) {
  const date = new Date(`${dateValue}T00:00:00`);

  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function ExtendEnrollmentDialog({
  enrollment,
  open,
  isSubmitting,
  errorMessage,
  onOpenChange,
  onSubmit,
}: ExtendEnrollmentDialogProps) {
  const minEndDate = enrollment ? getNextDay(enrollment.endDate) : '';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExtendEndDateFormValues>({
    resolver: zodResolver(extendEndDateSchema),
    defaultValues: {
      extendDays: '',
      endDate: '',
      reason: '',
    },
  });

  useEffect(() => {
    if (!enrollment || !open) {
      return;
    }

    reset({
      extendDays: '',
      endDate: '',
      reason: '',
    });
  }, [enrollment, open, reset]);

  const submit = (values: ExtendEndDateFormValues) => {
    const days = values.extendDays.trim();
    const endDate = values.endDate.trim();

    if (/^\d+$/.test(days) && Number(days) > 0) {
      onSubmit({
        reason: values.reason,
        extendDays: Number(days),
      });
      return;
    }

    onSubmit({
      reason: values.reason,
      endDate,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Extend payment validity</DialogTitle>
          <DialogDescription>
            {enrollment
              ? `Extend validity for ${enrollment.studentName} (${enrollment.sportsName ?? 'Sport'}). Currently valid till ${formatDate(enrollment.endDate)}.`
              : 'Select an enrollment to extend.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(submit)}>
          <div className="space-y-2">
            <Label htmlFor="extend-days">Extend by (days)</Label>
            <Input
              id="extend-days"
              placeholder="e.g. 10"
              inputMode="numeric"
              {...register('extendDays')}
            />
            <p className="text-muted-foreground text-xs">
              Example: 10 days pushes the payment due date forward by 10 days.
            </p>
            {errors.extendDays ? (
              <p className="text-destructive text-sm">{errors.extendDays.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="extend-end-date">Or set new end date</Label>
            <Input
              id="extend-end-date"
              type="date"
              min={minEndDate}
              {...register('endDate')}
            />
            {errors.endDate ? (
              <p className="text-destructive text-sm">{errors.endDate.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="extend-reason">Reason</Label>
            <Textarea
              id="extend-reason"
              rows={3}
              placeholder="Explain why this enrollment is being extended"
              {...register('reason')}
            />
            {errors.reason ? (
              <p className="text-destructive text-sm">{errors.reason.message}</p>
            ) : null}
          </div>

          {errorMessage ? (
            <p className="text-destructive text-sm">{errorMessage}</p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !enrollment}>
              {isSubmitting ? 'Saving...' : 'Save extension'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}