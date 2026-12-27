import { apiFetch } from '@/lib/api/client';

export interface Slot {
  slotId: number;
  sportsId: number;
  sportsName?: string;
  description: string;
  categoryId: number | null;
  categoryName?: string | null;
  isActive: number;
  isDeleted: number;
  createdOn: string | null;
  modifiedOn: string | null;
}

export interface CreateSlotRequest {
  sportsId: number;
  description: string;
  categoryId?: number;
  isActive?: number;
}

export interface UpdateSlotRequest {
  sportsId?: number;
  description?: string;
  categoryId?: number | null;
  isActive?: number;
}

export interface PublicEnrollmentSlotsResponse {
  slots: Slot[];
  configuredSlotCount: number;
  sportCapacity: number;
}

export function getPublicSlots(
  sportsId: number,
  categoryId?: number | null,
  options?: { excludeEnrollmentId?: number },
) {
  const params = new URLSearchParams({ sportsId: String(sportsId) });

  if (categoryId) {
    params.set('categoryId', String(categoryId));
  }

  if (options?.excludeEnrollmentId != null) {
    params.set('excludeEnrollmentId', String(options.excludeEnrollmentId));
  }

  return apiFetch<PublicEnrollmentSlotsResponse>(
    `/slots/public?${params.toString()}`,
  );
}

export function getSlots() {
  return apiFetch<Slot[]>('/slots');
}

export function getSlot(id: number) {
  return apiFetch<Slot>(`/slots/${id}`);
}

export function createSlot(payload: CreateSlotRequest) {
  return apiFetch<Slot>('/slots', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSlot(id: number, payload: UpdateSlotRequest) {
  return apiFetch<Slot>(`/slots/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteSlot(id: number) {
  return apiFetch<Slot>(`/slots/${id}`, {
    method: 'DELETE',
  });
}
