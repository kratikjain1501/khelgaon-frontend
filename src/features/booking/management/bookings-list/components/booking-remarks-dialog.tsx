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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BookingRecord } from '@/lib/api/booking/bookings';

const rejectSchema = z.object({
  remarks: z
    .string()
    .trim()
    .min(3, 'Please provide a reason (at least 3 characters)')
    .max(250, 'Remarks must be at most 250 characters'),
});

const approveSchema = z.object({
  remarks: z
    .string()
    .trim()
    .max(250, 'Remarks must be at most 250 characters')
    .optional(),
  totalFee: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid amount'),
});

export type BookingRemarksFormValues = {
  remarks: string;
  totalFee?: string;
};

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
    resolver: zodResolver(isReject ? rejectSchema : approveSchema),
    defaultValues: { remarks: '', totalFee: '' },
  });

  useEffect(() => {
    if (open && booking) {
      reset({
        remarks: '',
        totalFee: booking.totalFee ?? '',
      });
    }
  }, [booking, mode, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isReject ? 'Reject booking request' : 'Approve booking request'}
          </DialogTitle>
          <DialogDescription>
            {booking
              ? `${isReject ? 'Reject' : 'Approve'} request for ${booking.studentName} on ${booking.bookingDate}.`
              : 'Select a booking to continue.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {!isReject ? (
            <div className="space-y-2">
              <Label htmlFor="booking-total-fee">Payable amount (Rs)</Label>
              <Input
                id="booking-total-fee"
                inputMode="decimal"
                placeholder="1500"
                {...register('totalFee')}
              />
              {errors.totalFee ? (
                <p className="text-destructive text-sm">{errors.totalFee.message}</p>
              ) : (
                <p className="text-muted-foreground text-xs">
                  Member pays this amount only after approval (from My Bookings).
                </p>
              )}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="booking-remarks">
              {isReject ? 'Reason for rejection' : 'Note to member (optional)'}
            </Label>
            <Textarea
              id="booking-remarks"
              placeholder={
                isReject
                  ? 'Explain why this request cannot be approved…'
                  : 'Optional message shown on My Bookings…'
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
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={isReject ? 'destructive' : 'default'}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving…'
                : isReject
                  ? 'Reject request'
                  : 'Approve request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}