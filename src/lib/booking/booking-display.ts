import type { BookingRecord } from '@/lib/api/booking/bookings';

export function getEffectiveBookingDate(booking: BookingRecord) {
  return booking.rescheduledDate ?? booking.bookingDate;
}

export function getEffectiveSlotId(booking: BookingRecord) {
  return booking.rescheduledSlotId ?? booking.slotId;
}

export function hasBeenRescheduled(booking: BookingRecord) {
  return (
    booking.rescheduledDate !== null &&
    booking.rescheduledSlotId !== null &&
    (booking.rescheduledDate !== booking.bookingDate ||
      booking.rescheduledSlotId !== booking.slotId)
  );
}
