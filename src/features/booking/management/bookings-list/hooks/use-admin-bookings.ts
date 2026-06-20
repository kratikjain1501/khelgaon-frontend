import { useQuery } from '@tanstack/react-query';
import {
  getAdminBookings,
  type AdminBookingsQuery,
} from '@/lib/api/booking/bookings';

export function adminBookingsQueryKey(query: AdminBookingsQuery) {
  return ['admin-bookings', query] as const;
}

export function useAdminBookings(query: AdminBookingsQuery) {
  return useQuery({
    queryKey: adminBookingsQueryKey(query),
    queryFn: () => getAdminBookings(query),
  });
}
