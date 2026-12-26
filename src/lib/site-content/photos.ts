import type { SiteContentItem } from '@/lib/api/site-content';

export function getSiteContentPhotos(item: SiteContentItem) {
  const fromApi = item.imageUrls?.filter(Boolean) ?? [];
  const urls =
    fromApi.length > 0
      ? fromApi
      : item.imageUrl?.trim()
        ? [item.imageUrl.trim()]
        : [];

  return {
    cover: urls[0] ?? null,
    extras: urls.slice(1),
    all: urls,
  };
}

export function siteContentListPath(contentType: SiteContentItem['contentType']) {
  return contentType === 'achievement' ? '/achievements' : '/gallery';
}

export function siteContentDetailPath(
  contentType: SiteContentItem['contentType'],
  contentId: number,
) {
  const base = siteContentListPath(contentType);
  return `${base}/${contentId}`;
}

export function canOpenSiteContentDetail(contentId: number) {
  return contentId > 0;
}