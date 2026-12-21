import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SITE_CONTENT_CONFIG } from '@/features/site-content-management/site-content-config';
import {
  createSiteContent,
  deleteSiteContent,
  getManagedSiteContent,
  siteContentQueryKeys,
  updateSiteContent,
  type CreateSiteContentRequest,
  type SiteContentType,
  type UpdateSiteContentRequest,
} from '@/lib/api/site-content';
import { withMutationToast } from '@/lib/mutation-toast';

export function useManagedSiteContent(type: SiteContentType) {
  return useQuery({
    queryKey: siteContentQueryKeys.managed(type),
    queryFn: () => getManagedSiteContent(type),
  });
}

/** Refreshes both the admin list and the public website lists. */
function useInvalidateSiteContent() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: siteContentQueryKeys.all });
  };
}

export function useCreateSiteContent(type: SiteContentType) {
  const invalidate = useInvalidateSiteContent();

  return useMutation({
    mutationFn: (payload: Omit<CreateSiteContentRequest, 'contentType'>) =>
      createSiteContent({ ...payload, contentType: type }),
    ...withMutationToast({
      successMessage: `${SITE_CONTENT_CONFIG[type].itemLabel} created successfully`,
      onSuccess: invalidate,
    }),
  });
}

export function useUpdateSiteContent(type: SiteContentType) {
  const invalidate = useInvalidateSiteContent();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateSiteContentRequest;
    }) => updateSiteContent(id, payload),
    ...withMutationToast({
      successMessage: `${SITE_CONTENT_CONFIG[type].itemLabel} updated successfully`,
      onSuccess: invalidate,
    }),
  });
}

export function useDeleteSiteContent(type: SiteContentType) {
  const invalidate = useInvalidateSiteContent();

  return useMutation({
    mutationFn: (id: number) => deleteSiteContent(id),
    ...withMutationToast({
      successMessage: `${SITE_CONTENT_CONFIG[type].itemLabel} deleted successfully`,
      onSuccess: invalidate,
    }),
  });
}
