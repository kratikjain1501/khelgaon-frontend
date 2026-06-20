import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBookingSlot,
  deleteBookingSlot,
  getBookingSlot,
  getBookingSlots,
  updateBookingSlot,
  type CreateBookingSlotRequest,
  type UpdateBookingSlotRequest,
} from '@/lib/api/booking/booking-slots';
import { withMutationToast } from '@/lib/mutation-toast';

export const bookingSlotsQueryKey = ['booking-slots'] as const;

export function bookingSlotQueryKey(id: number) {
  return ['booking-slots', id] as const;
}

export function useBookingSlotsList() {
  return useQuery({
    queryKey: bookingSlotsQueryKey,
    queryFn: getBookingSlots,
  });
}

export function useBookingSlot(id: number | null) {
  return useQuery({
    queryKey: bookingSlotQueryKey(id ?? 0),
    queryFn: () => getBookingSlot(id!),
    enabled: id !== null,
  });
}

export function useCreateBookingSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingSlotRequest) => createBookingSlot(payload),
    ...withMutationToast({
      successMessage: 'Booking slot created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingSlotsQueryKey });
      },
    }),
  });
}

export function useUpdateBookingSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateBookingSlotRequest;
    }) => updateBookingSlot(id, payload),
    ...withMutationToast({
      successMessage: 'Booking slot updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: bookingSlotsQueryKey });
        void queryClient.invalidateQueries({
          queryKey: bookingSlotQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteBookingSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteBookingSlot(id),
    ...withMutationToast({
      successMessage: 'Booking slot deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingSlotsQueryKey });
      },
    }),
  });
}
