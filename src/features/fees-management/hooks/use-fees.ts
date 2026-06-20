import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFee,
  deleteFee,
  getFee,
  getFees,
  updateFee,
  type CreateFeeRequest,
  type UpdateFeeRequest,
} from '@/lib/api/fees';
import { withMutationToast } from '@/lib/mutation-toast';

export const feesQueryKey = ['admin-fees'] as const;

export function feeQueryKey(id: number) {
  return ['admin-fees', id] as const;
}

export function useFeesList() {
  return useQuery({
    queryKey: feesQueryKey,
    queryFn: getFees,
  });
}

export function useFee(id: number | null) {
  return useQuery({
    queryKey: feeQueryKey(id ?? 0),
    queryFn: () => getFee(id!),
    enabled: id !== null,
  });
}

export function useCreateFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateFeeRequest) => createFee(payload),
    ...withMutationToast({
      successMessage: 'Fee created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: feesQueryKey });
      },
    }),
  });
}

export function useUpdateFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateFeeRequest;
    }) => updateFee(id, payload),
    ...withMutationToast({
      successMessage: 'Fee updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: feesQueryKey });
        void queryClient.invalidateQueries({
          queryKey: feeQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteFee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteFee(id),
    ...withMutationToast({
      successMessage: 'Fee deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: feesQueryKey });
      },
    }),
  });
}
