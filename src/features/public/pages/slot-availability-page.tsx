import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '@/components/layout/page-container';
import { PageBanner } from '@/features/public/components/page-banner';
import { Button } from '@/components/ui/button';
import {
  BookingSlotAvailabilityPanel,
  isSlotPickerReadyForBooking,
  type BookingSlotPickerState,
} from '@/features/booking/public/components/booking-slot-availability-panel';
import { getBookingSportsSubCategories } from '@/lib/api/booking/booking-sports-sub-categories';
import { getPublicBookingSlots } from '@/lib/api/booking/booking-slots';
import { formatBookingDateInputValue } from '@/lib/format/booking-slot';

export function SlotAvailabilityPage() {
  const [picker, setPicker] = useState<BookingSlotPickerState>({
    sportsId: '',
    categoryId: '',
    bookingDate: formatBookingDateInputValue(new Date()),
    slotId: '',
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['public-booking-sub-categories'],
    queryFn: getBookingSportsSubCategories,
  });

  const requiresSubCategory = useMemo(
    () =>
      subCategories.some(
        (category) => String(category.sportsId) === picker.sportsId,
      ),
    [subCategories, picker.sportsId],
  );

  const canLoadSlots =
    Boolean(picker.sportsId) &&
    Boolean(picker.bookingDate) &&
    (!requiresSubCategory || Boolean(picker.categoryId));

  const { data: availableSlots = [] } = useQuery({
    queryKey: [
      'public-booking-slots',
      picker.sportsId,
      requiresSubCategory ? picker.categoryId : 'none',
      picker.bookingDate,
    ],
    queryFn: () =>
      getPublicBookingSlots(
        Number(picker.sportsId),
        requiresSubCategory && picker.categoryId
          ? Number(picker.categoryId)
          : null,
        picker.bookingDate,
      ),
    enabled: canLoadSlots,
    staleTime: 0,
  });

  const canBook = isSlotPickerReadyForBooking(
    picker,
    requiresSubCategory,
    availableSlots.length,
  );

  return (
    <>
      <PageBanner
        title="Slot Availability"
        subtitle="Pick a sport and date to see open facility slots. You can continue to booking only when a slot is available."
      />

      <PageContainer width="wide">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <BookingSlotAvailabilityPanel
            value={picker}
            onChange={(patch) => setPicker((current) => ({ ...current, ...patch }))}
          />

          <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
            {canBook ? (
              <Button asChild className="min-w-[10rem]">
                <Link
                  to="/bookings"
                  search={{
                    sportId: Number(picker.sportsId),
                    bookingDate: picker.bookingDate,
                    slotId: Number(picker.slotId),
                    categoryId: picker.categoryId
                      ? Number(picker.categoryId)
                      : undefined,
                    fromSlots: true,
                  }}
                >
                  Continue to book
                </Link>
              </Button>
            ) : (
              <Button type="button" disabled className="min-w-[10rem]">
                Continue to book
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to="/fee-structure">View fee structure</Link>
            </Button>
          </div>

          {!canBook ? (
            <p className="text-muted-foreground mt-3 text-sm">
              Select an available slot above to unlock booking.
            </p>
          ) : null}
        </section>
      </PageContainer>
    </>
  );
}