import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  approveBooking,
  rejectBooking,
  rescheduleBooking,
  updateBookingFee,
  type BookingRemarksRequest,
  type RescheduleBookingRequest,
  type UpdateBookingFeeRequest,
} from '@/lib/api/booking/bookings';
import { withMutationToast } from '@/lib/mutation-toast';

export function useApproveBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: number;
      payload?: BookingRemarksRequest;
    }) => approveBooking(bookingId, payload),
    ...withMutationToast({
      successMessage: 'Booking approved successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}

export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: number;
      payload?: BookingRemarksRequest;
    }) => rejectBooking(bookingId, payload),
    ...withMutationToast({
      successMessage: 'Booking rejected successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}

export function useRescheduleBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: number;
      payload: RescheduleBookingRequest;
    }) => rescheduleBooking(bookingId, payload),
    ...withMutationToast({
      successMessage: 'Booking rescheduled and approved',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}

export function useUpdateBookingFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: number;
      payload: UpdateBookingFeeRequest;
    }) => updateBookingFee(bookingId, payload),
    ...withMutationToast({
      successMessage: 'Booking fee updated successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      },
    }),
  });
}
