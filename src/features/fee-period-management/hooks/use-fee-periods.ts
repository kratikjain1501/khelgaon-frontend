import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFeePeriod,
  deleteFeePeriod,
  getFeePeriod,
  getFeePeriods,
  updateFeePeriod,
  type CreateFeePeriodRequest,
  type UpdateFeePeriodRequest,
} from '@/lib/api/fee-periods';
import { withMutationToast } from '@/lib/mutation-toast';

export const feePeriodsQueryKey = ['admin-fee-periods'] as const;

export function feePeriodQueryKey(id: number) {
  return ['admin-fee-periods', id] as const;
}

export function useFeePeriodsList() {
  return useQuery({
    queryKey: feePeriodsQueryKey,
    queryFn: getFeePeriods,
  });
}

export function useFeePeriod(id: number | null) {
  return useQuery({
    queryKey: feePeriodQueryKey(id ?? 0),
    queryFn: () => getFeePeriod(id!),
    enabled: id !== null,
  });
}

export function useCreateFeePeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateFeePeriodRequest) => createFeePeriod(payload),
    ...withMutationToast({
      successMessage: 'Fee period created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: feePeriodsQueryKey });
      },
    }),
  });
}

export function useUpdateFeePeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateFeePeriodRequest;
    }) => updateFeePeriod(id, payload),
    ...withMutationToast({
      successMessage: 'Fee period updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: feePeriodsQueryKey });
        void queryClient.invalidateQueries({
          queryKey: feePeriodQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteFeePeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteFeePeriod(id),
    ...withMutationToast({
      successMessage: 'Fee period deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: feePeriodsQueryKey });
      },
    }),
  });
}
