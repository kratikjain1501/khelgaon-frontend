import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { Button } from '@/components/ui/button';
import {
  BookingSlotAvailabilityPanel,
  isSlotPickerReadyForBooking,
  type BookingSlotPickerState,
} from '@/features/booking/public/components/booking-slot-availability-panel';
import { getPublicBookingSlots } from '@/lib/api/booking/booking-slots';
import { formatBookingDateInputValue } from '@/lib/format/booking-slot';
import { emptyBookingsSearch } from '@/lib/navigation/booking-route-search';

export function SlotAvailabilityPage() {
  const navigate = useNavigate();
  const [picker, setPicker] = useState<BookingSlotPickerState>({
    sportsId: '',
    bookingDate: formatBookingDateInputValue(new Date()),
    slotId: '',
  });

  const canLoadSlots =
    Boolean(picker.sportsId) && Boolean(picker.bookingDate);

  const { data: availableSlots = [] } = useQuery({
    queryKey: ['public-booking-slots', picker.sportsId, picker.bookingDate],
    queryFn: () =>
      getPublicBookingSlots(Number(picker.sportsId), null, picker.bookingDate),
    enabled: canLoadSlots,
    staleTime: 0,
  });

  const canBook = isSlotPickerReadyForBooking(picker, availableSlots.length);

  return (
    <>
      <PageBanner
        title="Slot Availability"
        subtitle="Pick a sport and date to see open slots and fees. Continue to booking after you choose a slot."
      />

      <PageContainer width="wide">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <BookingSlotAvailabilityPanel
            value={picker}
            onChange={(patch) => setPicker((current) => ({ ...current, ...patch }))}
          />

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              type="button"
              disabled={!canBook}
              onClick={() =>
                navigate({
                  to: '/bookings',
                  search: {
                    ...emptyBookingsSearch,
                    fromSlots: true,
                    sportId: picker.sportsId
                      ? Number(picker.sportsId)
                      : undefined,
                    slotId: picker.slotId ? Number(picker.slotId) : undefined,
                    bookingDate: picker.bookingDate || undefined,
                  },
                })
              }
            >
              Continue to booking
            </Button>
          </div>
        </section>
      </PageContainer>
    </>
  );
}