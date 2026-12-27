import { IndianRupee } from 'lucide-react';
import type { BookingSlot } from '@/lib/api/booking/booking-slots';
import { formatPublicSlotLabel } from '@/lib/format/booking-slot';

function formatAmount(amount: string | number) {
  const value = Number(amount);
  return Number.isNaN(value)
    ? String(amount)
    : value.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

type BookingSlotPricingSummaryProps = {
  slotId: string;
  selectedSlot: BookingSlot | null;
};

export function BookingSlotPricingSummary({
  slotId,
  selectedSlot,
}: BookingSlotPricingSummaryProps) {
  if (!slotId || !selectedSlot) {
    return null;
  }

  const fee = selectedSlot.amount ?? '0';

  return (
    <div
      className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-4 text-sm"
      aria-live="polite"
    >
      <span className="text-foreground flex items-center gap-2 font-semibold">
        <IndianRupee className="text-primary size-4" aria-hidden />
        Booking fee for this slot
      </span>
      <span className="text-muted-foreground mt-1 block">
        {formatPublicSlotLabel(selectedSlot)}
      </span>

      <span className="mt-3 block space-y-2">
        <span className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-muted-foreground">Payable per booking</span>
          <span className="text-primary text-xl font-bold tabular-nums">
            Rs {formatAmount(fee)}
          </span>
        </span>
        <span className="text-muted-foreground text-xs">
          MPKG members may receive a discount when you complete booking.
        </span>
      </span>
    </div>
  );
}