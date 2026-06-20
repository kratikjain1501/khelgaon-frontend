import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  activateEnrollment,
  deactivateEnrollment,
  extendEnrollmentEndDate,
  type ExtendEnrollmentEndDateRequest,
  type UpdateEnrollmentStatusRequest,
} from '@/lib/api/enrollment';
import { withMutationToast } from '@/lib/mutation-toast';

export function useExtendEnrollmentEndDate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: number;
      payload: ExtendEnrollmentEndDateRequest;
    }) => extendEnrollmentEndDate(enrollmentId, payload),
    ...withMutationToast({
      successMessage: 'Enrollment end date updated successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-enrollments'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}

export function useDeactivateEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: number;
      payload: UpdateEnrollmentStatusRequest;
    }) => deactivateEnrollment(enrollmentId, payload),
    ...withMutationToast({
      successMessage: 'Enrollment deactivated successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-enrollments'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}

export function useActivateEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: number;
      payload: UpdateEnrollmentStatusRequest;
    }) => activateEnrollment(enrollmentId, payload),
    ...withMutationToast({
      successMessage: 'Enrollment activated successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['admin-enrollments'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      },
    }),
  });
}
