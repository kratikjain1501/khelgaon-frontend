import { apiFetch } from '@/lib/api/client';

export interface BookingSport {
  sportsId: number;
  sportsName: string;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateBookingSportRequest {
  sportsName: string;
  isActive?: number;
}

export interface UpdateBookingSportRequest {
  sportsName?: string;
  isActive?: number;
}

export function getBookingSports() {
  return apiFetch<BookingSport[]>('/booking-sports');
}

export function getBookingSport(id: number) {
  return apiFetch<BookingSport>(`/booking-sports/${id}`);
}

export function createBookingSport(payload: CreateBookingSportRequest) {
  return apiFetch<BookingSport>('/booking-sports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBookingSport(id: number, payload: UpdateBookingSportRequest) {
  return apiFetch<BookingSport>(`/booking-sports/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBookingSport(id: number) {
  return apiFetch<BookingSport>(`/booking-sports/${id}`, {
    method: 'DELETE',
  });
}
