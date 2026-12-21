import type { SiteContentType } from '@/lib/api/site-content';

type SiteContentConfig = {
  pageTitle: string;
  pageDescription: string;
  /** Singular label, e.g. "Achievement". */
  itemLabel: string;
  listTitle: string;
  listDescription: string;
  emptyMessage: string;
  titlePlaceholder: string;
  descriptionPlaceholder: string;
  publicPath: '/achievements' | '/gallery';
};

export const SITE_CONTENT_CONFIG: Record<SiteContentType, SiteContentConfig> = {
  achievement: {
    pageTitle: 'Achievements',
    pageDescription:
      'Medals, records and milestones shown on the home page and the Achievements page.',
    itemLabel: 'Achievement',
    listTitle: 'All Achievements',
    listDescription: 'Newest first. Hidden items are not shown on the website.',
    emptyMessage: 'No achievements added yet. Add the first one from the form.',
    titlePlaceholder: 'e.g. Gold at State Swimming Championship',
    descriptionPlaceholder: 'Who achieved it, in which event, and when.',
    publicPath: '/achievements',
  },
  activity: {
    pageTitle: 'Gallery',
    pageDescription:
      'Khelgaon activities — events, camps and training sessions shown on the Gallery page.',
    itemLabel: 'Activity',
    listTitle: 'All Activities',
    listDescription: 'Newest first. Hidden items are not shown on the website.',
    emptyMessage: 'No activities added yet. Add the first one from the form.',
    titlePlaceholder: 'e.g. Summer Swimming Camp 2026',
    descriptionPlaceholder: 'What happened, who took part, and when.',
    publicPath: '/gallery',
  },
};
