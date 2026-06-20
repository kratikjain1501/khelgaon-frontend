import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBookingFee,
  deleteBookingFee,
  getBookingFee,
  getBookingFees,
  updateBookingFee,
  type CreateBookingFeeRequest,
  type UpdateBookingFeeRequest,
} from '@/lib/api/booking/booking-fees';
import { withMutationToast } from '@/lib/mutation-toast';

export const bookingFeesQueryKey = ['admin-booking-fees'] as const;

export function bookingFeeQueryKey(id: number) {
  return ['admin-booking-fees', id] as const;
}

export function useBookingFeesList() {
  return useQuery({
    queryKey: bookingFeesQueryKey,
    queryFn: getBookingFees,
  });
}

export function useBookingFee(id: number | null) {
  return useQuery({
    queryKey: bookingFeeQueryKey(id ?? 0),
    queryFn: () => getBookingFee(id!),
    enabled: id !== null,
  });
}

export function useCreateBookingFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingFeeRequest) => createBookingFee(payload),
    ...withMutationToast({
      successMessage: 'Booking fee created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingFeesQueryKey });
      },
    }),
  });
}

export function useUpdateBookingFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateBookingFeeRequest;
    }) => updateBookingFee(id, payload),
    ...withMutationToast({
      successMessage: 'Booking fee updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: bookingFeesQueryKey });
        void queryClient.invalidateQueries({
          queryKey: bookingFeeQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteBookingFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteBookingFee(id),
    ...withMutationToast({
      successMessage: 'Booking fee deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingFeesQueryKey });
      },
    }),
  });
}
