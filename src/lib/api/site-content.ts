import { apiFetch } from '@/lib/api/client';

/** Website content managed by admins: achievements and gallery activities. */
export const SITE_CONTENT_TYPES = ['achievement', 'activity'] as const;

export type SiteContentType = (typeof SITE_CONTENT_TYPES)[number];

export interface SiteContentItem {
  contentId: number;
  contentType: SiteContentType;
  title: string;
  description: string;
  imageUrl: string | null;
  createdOn: string | null;
}

export interface ManagedSiteContentItem extends SiteContentItem {
  isActive: number;
  modifiedOn: string | null;
}

export interface CreateSiteContentRequest {
  contentType: SiteContentType;
  title: string;
  description: string;
  imageUrl?: string;
  isActive?: number;
}

export interface UpdateSiteContentRequest {
  title?: string;
  description?: string;
  imageUrl?: string | null;
  isActive?: number;
}

export const siteContentQueryKeys = {
  all: ['site-content'] as const,
  published: (type: SiteContentType) =>
    ['site-content', 'published', type] as const,
  managed: (type: SiteContentType) =>
    ['site-content', 'managed', type] as const,
};

export function getPublishedSiteContent(type: SiteContentType) {
  return apiFetch<SiteContentItem[]>(`/site-content?type=${type}`);
}

export function getManagedSiteContent(type: SiteContentType) {
  return apiFetch<ManagedSiteContentItem[]>(
    `/site-content/manage?type=${type}`,
  );
}

export function createSiteContent(payload: CreateSiteContentRequest) {
  return apiFetch<ManagedSiteContentItem>('/site-content', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSiteContent(
  id: number,
  payload: UpdateSiteContentRequest,
) {
  return apiFetch<ManagedSiteContentItem>(`/site-content/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteSiteContent(id: number) {
  return apiFetch<ManagedSiteContentItem>(`/site-content/${id}`, {
    method: 'DELETE',
  });
}
