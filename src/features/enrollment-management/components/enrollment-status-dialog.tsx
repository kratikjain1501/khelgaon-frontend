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
          <DialogDescription className="space-y-2 text-left">
            {enrollment ? (
              <>
                <span>
                  {isDeactivate ? 'Deactivate' : 'Activate'} enrollment for{' '}
                  {enrollment.studentName} ({enrollment.sportsName ?? 'Sport'}).
                  A reason is required.
                </span>
                {isDeactivate ? (
                  <span className="block text-xs text-muted-foreground">
                    Only this sport&apos;s enrollment is affected. Other sports
                    for the same student stay as they are.
                  </span>
                ) : (
                  <span className="block text-xs text-muted-foreground">
                    Re-activation sets this sport enrollment&apos;s start date to
                    today and marks the next paid period to begin on the payment
                    date. Other sports for this student are unchanged.
                  </span>
                )}
              </>
            ) : (
              'Select an enrollment to update status.'
            )}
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
