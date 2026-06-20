import { apiFetch } from '@/lib/api/client';

export interface BookingFee {
  feeId: number;
  sportsId: number;
  sportsName?: string | null;
  categoryId: number | null;
  categoryName?: string | null;
  amount: string;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateBookingFeeRequest {
  sportsId: number;
  categoryId?: number | null;
  amount: string;
  isActive?: number;
}

export interface UpdateBookingFeeRequest {
  sportsId?: number;
  categoryId?: number | null;
  amount?: string;
  isActive?: number;
}

export function getBookingFees() {
  return apiFetch<BookingFee[]>('/booking-fees');
}

export function getBookingFee(id: number) {
  return apiFetch<BookingFee>(`/booking-fees/${id}`);
}

export function createBookingFee(payload: CreateBookingFeeRequest) {
  return apiFetch<BookingFee>('/booking-fees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBookingFee(id: number, payload: UpdateBookingFeeRequest) {
  return apiFetch<BookingFee>(`/booking-fees/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBookingFee(id: number) {
  return apiFetch<BookingFee>(`/booking-fees/${id}`, {
    method: 'DELETE',
  });
}
