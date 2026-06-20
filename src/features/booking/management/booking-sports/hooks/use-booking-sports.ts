import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBookingSport,
  deleteBookingSport,
  getBookingSport,
  getBookingSports,
  updateBookingSport,
  type CreateBookingSportRequest,
  type UpdateBookingSportRequest,
} from '@/lib/api/booking/booking-sports';
import { withMutationToast } from '@/lib/mutation-toast';

export const bookingSportsQueryKey = ['admin-booking-sports'] as const;

export function bookingSportQueryKey(id: number) {
  return ['admin-booking-sports', id] as const;
}

export function useBookingSportsList() {
  return useQuery({
    queryKey: bookingSportsQueryKey,
    queryFn: getBookingSports,
  });
}

export function useBookingSport(id: number | null) {
  return useQuery({
    queryKey: bookingSportQueryKey(id ?? 0),
    queryFn: () => getBookingSport(id!),
    enabled: id !== null,
  });
}

export function useCreateBookingSport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingSportRequest) => createBookingSport(payload),
    ...withMutationToast({
      successMessage: 'Booking sport created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingSportsQueryKey });
      },
    }),
  });
}

export function useUpdateBookingSport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateBookingSportRequest;
    }) => updateBookingSport(id, payload),
    ...withMutationToast({
      successMessage: 'Booking sport updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: bookingSportsQueryKey });
        void queryClient.invalidateQueries({
          queryKey: bookingSportQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteBookingSport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteBookingSport(id),
    ...withMutationToast({
      successMessage: 'Booking sport deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingSportsQueryKey });
      },
    }),
  });
}
