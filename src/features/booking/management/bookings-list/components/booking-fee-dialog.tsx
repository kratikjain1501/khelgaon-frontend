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

const feeSchema = z.object({
  totalFee: z
    .string()
    .trim()
    .regex(/^\d{1,8}(\.\d{1,2})?$/, 'Enter a valid amount'),
  remarks: z.string().trim().max(250, 'Remarks must be at most 250 characters'),
});

export type BookingFeeFormValues = z.infer<typeof feeSchema>;

type BookingFeeDialogProps = {
  booking: BookingRecord | null;
  open: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: BookingFeeFormValues) => Promise<void>;
};

export function BookingFeeDialog({
  booking,
  open,
  isSubmitting,
  errorMessage,
  onOpenChange,
  onSubmit,
}: BookingFeeDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingFeeFormValues>({
    resolver: zodResolver(feeSchema),
    defaultValues: {
      totalFee: '',
      remarks: '',
    },
  });

  useEffect(() => {
    if (!open || !booking) {
      return;
    }

    reset({
      totalFee: booking.totalFee ?? '',
      remarks: booking.remarks ?? '',
    });
  }, [booking, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Booking Fee</DialogTitle>
          <DialogDescription>
            {booking
              ? `Update fees for ${booking.studentName} while the request is awaiting approval. The user will see this amount before they pay.`
              : 'Select a booking to continue.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="booking-total-fee">Total Fee (Rs)</Label>
            <Input
              id="booking-total-fee"
              inputMode="decimal"
              placeholder="e.g. 500"
              {...register('totalFee')}
            />
            {errors.totalFee ? (
              <p className="text-destructive text-sm">{errors.totalFee.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="booking-fee-remarks">Remarks (optional)</Label>
            <Textarea
              id="booking-fee-remarks"
              placeholder="Reason for fee change"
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
            <Button type="submit" disabled={isSubmitting || !booking}>
              {isSubmitting ? 'Saving...' : 'Update Fee'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
