import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSlot,
  deleteSlot,
  getSlot,
  getSlots,
  updateSlot,
  type CreateSlotRequest,
  type UpdateSlotRequest,
} from '@/lib/api/slots';
import { withMutationToast } from '@/lib/mutation-toast';

export const slotsQueryKey = ['slots'] as const;

export function slotQueryKey(id: number) {
  return ['slots', id] as const;
}

export function useSlotsList() {
  return useQuery({
    queryKey: slotsQueryKey,
    queryFn: getSlots,
  });
}

export function useSlot(id: number | null) {
  return useQuery({
    queryKey: slotQueryKey(id ?? 0),
    queryFn: () => getSlot(id!),
    enabled: id !== null,
  });
}

export function useCreateSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSlotRequest) => createSlot(payload),
    ...withMutationToast({
      successMessage: 'Slot created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: slotsQueryKey });
      },
    }),
  });
}

export function useUpdateSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSlotRequest }) =>
      updateSlot(id, payload),
    ...withMutationToast({
      successMessage: 'Slot updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: slotsQueryKey });
        void queryClient.invalidateQueries({ queryKey: slotQueryKey(variables.id) });
      },
    }),
  });
}

export function useDeleteSlot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteSlot(id),
    ...withMutationToast({
      successMessage: 'Slot deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: slotsQueryKey });
      },
    }),
  });
}
