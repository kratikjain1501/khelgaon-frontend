import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
import type { BookingRecord } from '@/lib/api/booking/bookings';

const remarksSchema = z.object({
  remarks: z.string().trim().max(250, 'Remarks must be at most 250 characters'),
});

export type BookingRemarksFormValues = z.infer<typeof remarksSchema>;

type BookingRemarksDialogProps = {
  booking: BookingRecord | null;
  mode: 'approve' | 'reject' | null;
  open: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: BookingRemarksFormValues) => Promise<void>;
};

export function BookingRemarksDialog({
  booking,
  mode,
  open,
  isSubmitting,
  errorMessage,
  onOpenChange,
  onSubmit,
}: BookingRemarksDialogProps) {
  const isReject = mode === 'reject';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingRemarksFormValues>({
    resolver: zodResolver(remarksSchema),
    defaultValues: { remarks: '' },
  });

  useEffect(() => {
    if (open) {
      reset({ remarks: '' });
    }
  }, [booking, mode, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isReject ? 'Reject Booking' : 'Approve Booking'}
          </DialogTitle>
          <DialogDescription>
            {booking
              ? `${isReject ? 'Reject' : 'Approve'} booking for ${booking.studentName} on ${booking.bookingDate}.`
              : 'Select a booking to continue.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="booking-remarks">Remarks (optional)</Label>
            <Textarea
              id="booking-remarks"
              placeholder={
                isReject
                  ? 'Reason for rejection'
                  : 'Approval notes for internal reference'
              }
              rows={3}
              {...register('remarks')}
            />
            {errors.remarks ? (
              <p className="text-destructive text-sm">{errors.remarks.message}</p>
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
              variant={isReject ? 'destructive' : 'default'}
              disabled={isSubmitting || !booking || !mode}
            >
              {isSubmitting
                ? 'Saving...'
                : isReject
                  ? 'Reject Booking'
                  : 'Approve Booking'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
