import { apiFetch } from '@/lib/api/client';

export type PublicCoachContact = {
  name: string;
  mobileNo: string;
  sportsName: string;
};

export function getPublicCoaches() {
  return apiFetch<PublicCoachContact[]>('/public/contact/coaches');
}