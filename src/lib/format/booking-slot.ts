import { format12HourTimeRange } from '@/lib/format/booking-time';

export function formatBookingDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatPublicSlotLabel(slot: {
  description: string;
  startTime?: string;
  endTime?: string;
}) {
  if (slot.startTime && slot.endTime) {
    return `${slot.description} (${format12HourTimeRange(slot.startTime, slot.endTime)})`;
  }

  return slot.description;
}