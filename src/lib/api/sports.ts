import { apiFetch } from '@/lib/api/client';

export interface Sport {
  sportsId: number;
  sportsName: string;
  capacity: number;
  registrationFee: string;
  imageUrl: string | null;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateSportRequest {
  sportsName: string;
  capacity: number;
  registrationFee: string;
  imageUrl?: string;
  isActive?: number;
}

export interface UpdateSportRequest {
  sportsName?: string;
  capacity?: number;
  registrationFee?: string;
  imageUrl?: string | null;
  isActive?: number;
}

export function getSports() {
  return apiFetch<Sport[]>('/sports');
}

export function getSport(id: number) {
  return apiFetch<Sport>(`/sports/${id}`);
}

export function createSport(payload: CreateSportRequest) {
  return apiFetch<Sport>('/sports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSport(id: number, payload: UpdateSportRequest) {
  return apiFetch<Sport>(`/sports/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteSport(id: number) {
  return apiFetch<Sport>(`/sports/${id}`, {
    method: 'DELETE',
  });
}
