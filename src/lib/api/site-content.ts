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
  /** Cover plus extra achievement photos for the public site. */
  imageUrls?: string[];
  sportsId?: number | null;
  sportsName?: string | null;
  achievementCategory?: string | null;
  achievementLevel?: string | null;
  tournamentName?: string | null;
  createdOn: string | null;
}

export interface ManagedSiteContentItem extends SiteContentItem {
  isActive: number;
  modifiedOn: string | null;
  additionalImageUrls?: string[];
}

export interface CreateSiteContentRequest {
  contentType: SiteContentType;
  title: string;
  description: string;
  imageUrl?: string;
  additionalImageUrls?: string[];
  sportsId?: number;
  achievementCategory?: string;
  achievementLevel?: string;
  tournamentName?: string;
  isActive?: number;
}

export interface UpdateSiteContentRequest {
  title?: string;
  description?: string;
  imageUrl?: string | null;
  additionalImageUrls?: string[] | null;
  sportsId?: number | null;
  achievementCategory?: string | null;
  achievementLevel?: string | null;
  tournamentName?: string | null;
  isActive?: number;
}

export const siteContentQueryKeys = {
  all: ['site-content'] as const,
  published: (type: SiteContentType, sportsId?: number | null) =>
    ['site-content', 'published', type, sportsId ?? 'all'] as const,
  publishedItem: (type: SiteContentType, id: number) =>
    ['site-content', 'published', type, id] as const,
  managed: (type: SiteContentType) =>
    ['site-content', 'managed', type] as const,
};

export function getPublishedSiteContent(
  type: SiteContentType,
  sportsId?: number | null,
) {
  const params = new URLSearchParams({ type });
  if (sportsId) {
    params.set('sportsId', String(sportsId));
  }
  return apiFetch<SiteContentItem[]>(`/site-content?${params.toString()}`);
}

export function getPublishedSiteContentItem(
  contentId: number,
  type: SiteContentType,
) {
  return apiFetch<SiteContentItem>(
    `/site-content/${contentId}?type=${type}`,
  );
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
