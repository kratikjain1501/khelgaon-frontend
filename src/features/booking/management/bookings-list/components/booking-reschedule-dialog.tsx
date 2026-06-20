import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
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
import { getPublicBookingSlots } from '@/lib/api/booking/booking-slots';
import type { BookingRecord } from '@/lib/api/booking/bookings';
import {
  getEffectiveBookingDate,
  getEffectiveSlotId,
} from '@/lib/booking/booking-display';
import { format12HourTimeRange } from '@/lib/format/booking-time';

function formatDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const rescheduleSchema = z.object({
  bookingDate: z.string().min(1, 'Please select a booking date'),
  slotId: z.string().min(1, 'Please select a slot'),
});

export type BookingRescheduleFormValues = z.infer<typeof rescheduleSchema>;

type BookingRescheduleDialogProps = {
  booking: BookingRecord | null;
  open: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: BookingRescheduleFormValues) => Promise<void>;
};

export function BookingRescheduleDialog({
  booking,
  open,
  isSubmitting,
  errorMessage,
  onOpenChange,
  onSubmit,
}: BookingRescheduleDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingRescheduleFormValues>({
    resolver: zodResolver(rescheduleSchema),
    defaultValues: {
      bookingDate: formatDateInputValue(new Date()),
      slotId: '',
    },
  });

  const selectedDate = watch('bookingDate');
  const selectedSlotId = watch('slotId');

  const { data: availableSlots = [], isLoading: slotsLoading } = useQuery({
    queryKey: [
      'admin-reschedule-slots',
      booking?.sportsId,
      booking?.categoryId,
      selectedDate,
    ],
    queryFn: () =>
      getPublicBookingSlots(
        booking!.sportsId!,
        booking!.categoryId,
        selectedDate,
      ),
    enabled:
      open &&
      Boolean(booking?.sportsId) &&
      Boolean(selectedDate),
  });

  const selectableSlots = useMemo(() => {
    if (!booking) {
      return availableSlots;
    }

    const effectiveDate = getEffectiveBookingDate(booking);
    const effectiveSlotId = getEffectiveSlotId(booking);

    return availableSlots.filter(
      (slot) =>
        slot.slotId !== effectiveSlotId || selectedDate !== effectiveDate,
    );
  }, [availableSlots, booking, selectedDate]);

  useEffect(() => {
    if (!open || !booking) {
      return;
    }

    reset({
      bookingDate: getEffectiveBookingDate(booking),
      slotId: getEffectiveSlotId(booking)
        ? String(getEffectiveSlotId(booking))
        : '',
    });
  }, [booking, open, reset]);

  useEffect(() => {
    if (
      selectedSlotId &&
      !selectableSlots.some((slot) => String(slot.slotId) === selectedSlotId)
    ) {
      setValue('slotId', selectableSlots[0] ? String(selectableSlots[0].slotId) : '');
    }
  }, [selectableSlots, selectedSlotId, setValue]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve and Reschedule</DialogTitle>
          <DialogDescription>
            {booking
              ? `Change ${booking.studentName}'s booking date and slot. The booking will be approved automatically.`
              : 'Select a booking to continue.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="reschedule-date">New Booking Date</Label>
            <Input
              id="reschedule-date"
              type="date"
              min={formatDateInputValue(new Date())}
              {...register('bookingDate')}
            />
            {errors.bookingDate ? (
              <p className="text-destructive text-sm">
                {errors.bookingDate.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reschedule-slot">Available Slots</Label>
            <select
              id="reschedule-slot"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
              disabled={slotsLoading || selectableSlots.length === 0}
              {...register('slotId')}
            >
              {slotsLoading ? (
                <option value="">Loading slots...</option>
              ) : selectableSlots.length === 0 ? (
                <option value="">No available slots for selected date</option>
              ) : (
                selectableSlots.map((slot) => (
                  <option key={slot.slotId} value={slot.slotId}>
                    {slot.description} (
                    {format12HourTimeRange(slot.startTime, slot.endTime)})
                  </option>
                ))
              )}
            </select>
            {errors.slotId ? (
              <p className="text-destructive text-sm">{errors.slotId.message}</p>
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
              disabled={
                isSubmitting ||
                !booking ||
                slotsLoading ||
                selectableSlots.length === 0
              }
            >
              {isSubmitting ? 'Saving...' : 'Approve and Reschedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
