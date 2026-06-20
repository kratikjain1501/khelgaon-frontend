import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSportsSubCategory,
  deleteSportsSubCategory,
  getSportsSubCategories,
  getSportsSubCategory,
  updateSportsSubCategory,
  type CreateSportsSubCategoryRequest,
  type UpdateSportsSubCategoryRequest,
} from '@/lib/api/sports-sub-categories';
import { withMutationToast } from '@/lib/mutation-toast';

export const sportsSubCategoriesQueryKey = ['sports-sub-categories'] as const;

export function sportsSubCategoryQueryKey(id: number) {
  return ['sports-sub-categories', id] as const;
}

export function useSportsSubCategoriesList() {
  return useQuery({
    queryKey: sportsSubCategoriesQueryKey,
    queryFn: getSportsSubCategories,
  });
}

export function useSportsSubCategory(id: number | null) {
  return useQuery({
    queryKey: sportsSubCategoryQueryKey(id ?? 0),
    queryFn: () => getSportsSubCategory(id!),
    enabled: id !== null,
  });
}

export function useCreateSportsSubCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSportsSubCategoryRequest) =>
      createSportsSubCategory(payload),
    ...withMutationToast({
      successMessage: 'Sports sub-category created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: sportsSubCategoriesQueryKey });
      },
    }),
  });
}

export function useUpdateSportsSubCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateSportsSubCategoryRequest;
    }) => updateSportsSubCategory(id, payload),
    ...withMutationToast({
      successMessage: 'Sports sub-category updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: sportsSubCategoriesQueryKey });
        void queryClient.invalidateQueries({
          queryKey: sportsSubCategoryQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteSportsSubCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteSportsSubCategory(id),
    ...withMutationToast({
      successMessage: 'Sports sub-category deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: sportsSubCategoriesQueryKey });
      },
    }),
  });
}
