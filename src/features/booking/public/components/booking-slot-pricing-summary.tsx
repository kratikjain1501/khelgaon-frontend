import { useQuery } from '@tanstack/react-query';
import { IndianRupee } from 'lucide-react';
import { ApiError } from '@/lib/api/client';
import { calculateBookingFees } from '@/lib/api/booking/bookings';
import type { BookingSlot } from '@/lib/api/booking/booking-slots';
import { formatPublicSlotLabel } from '@/lib/format/booking-slot';

function formatAmount(amount: string) {
  const value = Number(amount);
  return Number.isNaN(value)
    ? amount
    : value.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

type BookingSlotPricingSummaryProps = {
  sportsId: string;
  categoryId: string;
  requiresSubCategory: boolean;
  slotId: string;
  selectedSlot: BookingSlot | null;
};

export function BookingSlotPricingSummary({
  sportsId,
  categoryId,
  requiresSubCategory,
  slotId,
  selectedSlot,
}: BookingSlotPricingSummaryProps) {
  const canQuote =
    Boolean(slotId) &&
    Boolean(sportsId) &&
    (!requiresSubCategory || Boolean(categoryId));

  const feeQuoteQuery = useQuery({
    queryKey: [
      'booking-slot-pricing',
      sportsId,
      requiresSubCategory ? categoryId : 'none',
    ],
    queryFn: () =>
      calculateBookingFees({
        sportsId: Number(sportsId),
        categoryId: requiresSubCategory ? Number(categoryId) : null,
      }),
    enabled: canQuote,
  });

  if (!slotId || !selectedSlot) {
    return null;
  }

  const feeQuote = feeQuoteQuery.data;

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
        {formatPublicSlotLabel(selectedSlot)} · same rate applies for this sport
        {requiresSubCategory && feeQuote?.categoryName
          ? ` (${feeQuote.categoryName})`
          : ''}
      </span>

      {feeQuoteQuery.isLoading ? (
        <span className="text-muted-foreground mt-3 block">Calculating fee…</span>
      ) : null}

      {feeQuoteQuery.isError ? (
        <span className="text-destructive mt-3 block">
          {feeQuoteQuery.error instanceof ApiError
            ? feeQuoteQuery.error.message
            : 'Unable to load booking fee.'}
        </span>
      ) : null}

      {feeQuote ? (
        <span className="mt-3 block space-y-2">
          <span className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-muted-foreground">Payable per booking</span>
            <span className="text-primary text-xl font-bold tabular-nums">
              Rs {formatAmount(feeQuote.totalFee)}
            </span>
          </span>
          {feeQuote.memberDiscountApplied ? (
            <span className="text-green-800 text-xs font-medium">
              Member discount {feeQuote.memberDiscountPercent}% applied.
            </span>
          ) : (
            <span className="text-muted-foreground text-xs">
              Final amount may be lower for verified MPKG members when you
              complete booking.
            </span>
          )}
        </span>
      ) : null}
    </div>
  );
}