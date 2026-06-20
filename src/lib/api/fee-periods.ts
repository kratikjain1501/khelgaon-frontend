import { apiFetch } from '@/lib/api/client';

export interface FeePeriod {
  periodId: number;
  periodName: string;
  months: number;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateFeePeriodRequest {
  periodName: string;
  months: number;
  isActive?: number;
}

export interface UpdateFeePeriodRequest {
  periodName?: string;
  months?: number;
  isActive?: number;
}

export function getFeePeriods() {
  return apiFetch<FeePeriod[]>('/fee-periods');
}

export function getFeePeriod(id: number) {
  return apiFetch<FeePeriod>(`/fee-periods/${id}`);
}

export function createFeePeriod(payload: CreateFeePeriodRequest) {
  return apiFetch<FeePeriod>('/fee-periods', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFeePeriod(id: number, payload: UpdateFeePeriodRequest) {
  return apiFetch<FeePeriod>(`/fee-periods/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteFeePeriod(id: number) {
  return apiFetch<FeePeriod>(`/fee-periods/${id}`, {
    method: 'DELETE',
  });
}
