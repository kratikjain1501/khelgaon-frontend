import { apiFetch } from '@/lib/api/client';

export interface BookingSportsSubCategory {
  categoryId: number;
  categoryName: string;
  sportsId: number;
  sportsName?: string;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateBookingSportsSubCategoryRequest {
  categoryName: string;
  sportsId: number;
  isActive?: number;
}

export interface UpdateBookingSportsSubCategoryRequest {
  categoryName?: string;
  sportsId?: number;
  isActive?: number;
}

export function getBookingSportsSubCategories() {
  return apiFetch<BookingSportsSubCategory[]>('/booking-sports-sub-categories');
}

export function getBookingSportsSubCategory(id: number) {
  return apiFetch<BookingSportsSubCategory>(`/booking-sports-sub-categories/${id}`);
}

export function createBookingSportsSubCategory(
  payload: CreateBookingSportsSubCategoryRequest,
) {
  return apiFetch<BookingSportsSubCategory>('/booking-sports-sub-categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBookingSportsSubCategory(
  id: number,
  payload: UpdateBookingSportsSubCategoryRequest,
) {
  return apiFetch<BookingSportsSubCategory>(`/booking-sports-sub-categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBookingSportsSubCategory(id: number) {
  return apiFetch<BookingSportsSubCategory>(`/booking-sports-sub-categories/${id}`, {
    method: 'DELETE',
  });
}
