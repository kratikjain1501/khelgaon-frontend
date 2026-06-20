import { apiFetch } from '@/lib/api/client';

export interface Fee {
  feeId: number;
  periodId: number;
  periodName?: string | null;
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

export interface CreateFeeRequest {
  periodId: number;
  sportsId: number;
  categoryId?: number | null;
  amount: string;
  isActive?: number;
}

export interface UpdateFeeRequest {
  periodId?: number;
  sportsId?: number;
  categoryId?: number | null;
  amount?: string;
  isActive?: number;
}

export function getFees() {
  return apiFetch<Fee[]>('/fees');
}

export function getFee(id: number) {
  return apiFetch<Fee>(`/fees/${id}`);
}

export function createFee(payload: CreateFeeRequest) {
  return apiFetch<Fee>('/fees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFee(id: number, payload: UpdateFeeRequest) {
  return apiFetch<Fee>(`/fees/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteFee(id: number) {
  return apiFetch<Fee>(`/fees/${id}`, {
    method: 'DELETE',
  });
}
