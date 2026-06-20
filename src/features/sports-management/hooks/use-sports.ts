import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSport,
  deleteSport,
  getSport,
  getSports,
  updateSport,
  type CreateSportRequest,
  type UpdateSportRequest,
} from '@/lib/api/sports';
import { withMutationToast } from '@/lib/mutation-toast';

export const sportsQueryKey = ['admin-sports'] as const;

export function sportQueryKey(id: number) {
  return ['admin-sports', id] as const;
}

export function useSportsList() {
  return useQuery({
    queryKey: sportsQueryKey,
    queryFn: getSports,
  });
}

export function useSport(id: number | null) {
  return useQuery({
    queryKey: sportQueryKey(id ?? 0),
    queryFn: () => getSport(id!),
    enabled: id !== null,
  });
}

export function useCreateSport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSportRequest) => createSport(payload),
    ...withMutationToast({
      successMessage: 'Sport created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: sportsQueryKey });
      },
    }),
  });
}

export function useUpdateSport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateSportRequest;
    }) => updateSport(id, payload),
    ...withMutationToast({
      successMessage: 'Sport updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: sportsQueryKey });
        void queryClient.invalidateQueries({
          queryKey: sportQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteSport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteSport(id),
    ...withMutationToast({
      successMessage: 'Sport deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: sportsQueryKey });
      },
    }),
  });
}
