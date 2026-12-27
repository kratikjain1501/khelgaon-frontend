import { apiFetch } from '@/lib/api/client';

export interface BookingSlot {
  slotId: number;
  sportsId: number;
  sportsName?: string;
  description: string;
  startTime: string;
  endTime: string;
  categoryId: number | null;
  categoryName?: string | null;
  amount?: string;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateBookingSlotRequest {
  sportsId: number;
  description: string;
  startTime: string;
  endTime: string;
  amount: string;
  isActive?: number;
}

export interface UpdateBookingSlotRequest {
  sportsId?: number;
  description?: string;
  startTime?: string;
  endTime?: string;
  categoryId?: number | null;
  isActive?: number;
}

export function getPublicBookingSlots(
  sportsId: number,
  categoryId?: number | null,
  bookingDate?: string,
) {
  const params = new URLSearchParams({ sportsId: String(sportsId) });

  if (categoryId) {
    params.set('categoryId', String(categoryId));
  }

  if (bookingDate) {
    params.set('bookingDate', bookingDate);
  }

  return apiFetch<BookingSlot[]>(`/booking-slots/public?${params.toString()}`);
}

export function getBookingSlots() {
  return apiFetch<BookingSlot[]>('/booking-slots');
}

export function getBookingSlot(id: number) {
  return apiFetch<BookingSlot>(`/booking-slots/${id}`);
}

export function createBookingSlot(payload: CreateBookingSlotRequest) {
  return apiFetch<BookingSlot>('/booking-slots', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBookingSlot(id: number, payload: UpdateBookingSlotRequest) {
  return apiFetch<BookingSlot>(`/booking-slots/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBookingSlot(id: number) {
  return apiFetch<BookingSlot>(`/booking-slots/${id}`, {
    method: 'DELETE',
  });
}
