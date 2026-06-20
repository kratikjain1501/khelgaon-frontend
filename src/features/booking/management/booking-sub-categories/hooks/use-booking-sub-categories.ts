import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBookingSportsSubCategory,
  deleteBookingSportsSubCategory,
  getBookingSportsSubCategories,
  getBookingSportsSubCategory,
  updateBookingSportsSubCategory,
  type CreateBookingSportsSubCategoryRequest,
  type UpdateBookingSportsSubCategoryRequest,
} from '@/lib/api/booking/booking-sports-sub-categories';
import { withMutationToast } from '@/lib/mutation-toast';

export const bookingSportsSubCategoriesQueryKey = [
  'booking-sports-sub-categories',
] as const;

export function bookingSportsSubCategoryQueryKey(id: number) {
  return ['booking-sports-sub-categories', id] as const;
}

export function useBookingSportsSubCategoriesList() {
  return useQuery({
    queryKey: bookingSportsSubCategoriesQueryKey,
    queryFn: getBookingSportsSubCategories,
  });
}

export function useBookingSportsSubCategory(id: number | null) {
  return useQuery({
    queryKey: bookingSportsSubCategoryQueryKey(id ?? 0),
    queryFn: () => getBookingSportsSubCategory(id!),
    enabled: id !== null,
  });
}

export function useCreateBookingSportsSubCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingSportsSubCategoryRequest) =>
      createBookingSportsSubCategory(payload),
    ...withMutationToast({
      successMessage: 'Booking sports sub-category created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: bookingSportsSubCategoriesQueryKey,
        });
      },
    }),
  });
}

export function useUpdateBookingSportsSubCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateBookingSportsSubCategoryRequest;
    }) => updateBookingSportsSubCategory(id, payload),
    ...withMutationToast({
      successMessage: 'Booking sports sub-category updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({
          queryKey: bookingSportsSubCategoriesQueryKey,
        });
        void queryClient.invalidateQueries({
          queryKey: bookingSportsSubCategoryQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteBookingSportsSubCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteBookingSportsSubCategory(id),
    ...withMutationToast({
      successMessage: 'Booking sports sub-category deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: bookingSportsSubCategoriesQueryKey,
        });
      },
    }),
  });
}
