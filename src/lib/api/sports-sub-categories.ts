import { apiFetch } from '@/lib/api/client';

export interface SportsSubCategory {
  categoryId: number;
  categoryName: string;
  sportsId: number;
  sportsName?: string;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateSportsSubCategoryRequest {
  categoryName: string;
  sportsId: number;
  isActive?: number;
}

export interface UpdateSportsSubCategoryRequest {
  categoryName?: string;
  sportsId?: number;
  isActive?: number;
}

export function getSportsSubCategories() {
  return apiFetch<SportsSubCategory[]>('/sports-sub-categories');
}

export function getSportsSubCategory(id: number) {
  return apiFetch<SportsSubCategory>(`/sports-sub-categories/${id}`);
}

export function createSportsSubCategory(payload: CreateSportsSubCategoryRequest) {
  return apiFetch<SportsSubCategory>('/sports-sub-categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSportsSubCategory(
  id: number,
  payload: UpdateSportsSubCategoryRequest,
) {
  return apiFetch<SportsSubCategory>(`/sports-sub-categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteSportsSubCategory(id: number) {
  return apiFetch<SportsSubCategory>(`/sports-sub-categories/${id}`, {
    method: 'DELETE',
  });
}
