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

const reasonSchema = z
  .string()
  .trim()
  .min(5, 'Reason must be at least 5 characters')
  .max(500, 'Reason must be at most 500 characters');

const extendEndDateSchema = z.object({
  endDate: z.string().min(1, 'End date is required'),
  reason: reasonSchema,
});

export type ExtendEndDateFormValues = z.infer<typeof extendEndDateSchema>;

type ExtendEnrollmentDialogProps = {
  enrollment: StudentEnrollmentRecord | null;
  open: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ExtendEndDateFormValues) => void;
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
      endDate: minEndDate,
      reason: '',
    },
  });

  useEffect(() => {
    if (!enrollment || !open) {
      return;
    }

    reset({
      endDate: getNextDay(enrollment.endDate),
      reason: '',
    });
  }, [enrollment, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Extend Enrollment End Date</DialogTitle>
          <DialogDescription>
            {enrollment
              ? `Extend enrollment for ${enrollment.studentName} (${enrollment.sportsName ?? 'Sport'}). Current end date: ${enrollment.endDate}.`
              : 'Select an enrollment to extend.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="extend-end-date">New End Date</Label>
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
              placeholder="Explain why the end date is being extended"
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
              {isSubmitting ? 'Saving...' : 'Extend End Date'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
