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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { StudentEnrollmentRecord } from '@/lib/api/enrollment';
import { formatDate } from '@/lib/format/date';

const statusSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, 'Reason must be at least 5 characters')
    .max(500, 'Reason must be at most 500 characters'),
});

export type EnrollmentStatusFormValues = z.infer<typeof statusSchema>;

type EnrollmentStatusDialogProps = {
  enrollment: StudentEnrollmentRecord | null;
  mode: 'activate' | 'deactivate' | null;
  open: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: EnrollmentStatusFormValues) => void;
};

export function EnrollmentStatusDialog({
  enrollment,
  mode,
  open,
  isSubmitting,
  errorMessage,
  onOpenChange,
  onSubmit,
}: EnrollmentStatusDialogProps) {
  const isDeactivate = mode === 'deactivate';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnrollmentStatusFormValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      reason: '',
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    reset({ reason: '' });
  }, [enrollment, mode, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isDeactivate ? 'Deactivate Enrollment' : 'Activate Enrollment'}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-2 text-sm text-muted-foreground">
              {enrollment ? (
                <>
                  <p>
                    {isDeactivate ? 'Deactivate' : 'Activate'} enrollment for{' '}
                    <strong className="text-foreground">
                      {enrollment.studentName}
                    </strong>{' '}
                    ({enrollment.sportsName ?? 'Sport'}). A reason is required.
                  </p>
                  {isDeactivate ? (
                    <p>
                      While deactivated, this enrollment does not count as active.
                      The student may start a <strong>new</strong> enrollment in the
                      same sport from today; any remaining days on this record are
                      lost and do not carry over.
                    </p>
                  ) : (
                    <p>
                      Re-activating restores this same enrollment with the original
                      end date (
                      {enrollment.endDate ? formatDate(enrollment.endDate) : '—'}
                      ). The student cannot open a duplicate enrollment while this
                      one is active again.
                    </p>
                  )}
                </>
              ) : (
                <p>Select an enrollment to update status.</p>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="status-reason">Reason</Label>
            <Textarea
              id="status-reason"
              placeholder={
                isDeactivate
                  ? 'Explain why this enrollment is being deactivated'
                  : 'Explain why this enrollment is being activated'
              }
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
            <Button
              type="submit"
              variant={isDeactivate ? 'destructive' : 'default'}
              disabled={isSubmitting || !enrollment || !mode}
            >
              {isSubmitting
                ? 'Saving...'
                : isDeactivate
                  ? 'Deactivate'
                  : 'Activate'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
