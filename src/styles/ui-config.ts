import { cn } from '@/lib/utils';

/**

 * ═══════════════════════════════════════════════════════════════════

 *  UI CONFIG — layout, spacing, typography (non-color)

 *

 *  Colors live in `theme.css` only.

 *  Change this file to retune spacing, widths, and shared UI patterns

 *  across public + admin surfaces.

 * ═══════════════════════════════════════════════════════════════════

 */

export const uiConfig = {
  container: {
    base: 'mx-auto w-full px-4 sm:px-6 lg:px-8',

    wide: 'max-w-7xl',

    prose: 'max-w-4xl',

    narrow: 'max-w-3xl',
  },

  section: {
    default: 'py-14 lg:py-20',

    compact: 'py-10 sm:py-12',

    hero: 'py-12 sm:py-16 lg:py-20',

    flush: 'py-0',
  },

  header: {
    shell: 'py-3 lg:py-3.5',

    mobileNav: 'py-4',
  },

  footer: {
    main: 'py-14',

    bar: 'py-5',
  },

  gap: {
    page: 'space-y-6',

    section: 'space-y-8',

    form: 'space-y-6',

    grid: 'gap-5 lg:gap-6',

    gridLg: 'gap-6 lg:gap-8',
  },

  typography: {
    pageTitle: 'text-2xl font-semibold tracking-tight text-foreground',

    pageSubtitle: 'text-muted-foreground text-sm',

    sectionEyebrow:
      'text-primary text-sm font-semibold tracking-wide uppercase',

    sectionTitle: 'text-foreground text-2xl font-bold sm:text-3xl',

    sectionSubtitle: 'text-muted-foreground mt-2 text-sm leading-relaxed',

    body: 'text-foreground leading-relaxed',

    bodyMuted: 'text-muted-foreground leading-relaxed',
  },

  surfaces: {
    card: 'rounded-2xl border border-border bg-card shadow-sm',

    cardHover:
      'rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md',

    formCard: 'rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8',

    panel: 'rounded-xl border border-border bg-card',
  },

  admin: {
    page: 'space-y-6',
    main: 'flex-1 min-w-0 overflow-x-hidden p-4 sm:p-6 lg:p-8 xl:p-10',
    // `grid-cols-1` keeps the single mobile column shrinkable so wide tables scroll inside their card.
    crudGrid: 'grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]',
  },
} as const;

export type PageWidth = keyof Pick<
  typeof uiConfig.container,
  'wide' | 'prose' | 'narrow'
>;

export type SectionSpacing = keyof typeof uiConfig.section;

/** Full-width page section with consistent horizontal + vertical padding. */

export function pageSectionClasses(
  width: PageWidth = 'wide',

  spacing: SectionSpacing = 'default',

  className?: string,
) {
  return cn(
    uiConfig.container.base,

    uiConfig.container[width],

    uiConfig.section[spacing],

    className,
  );
}

/** Inline page container without vertical section padding. */

export function pageContainerClasses(
  width: PageWidth = 'wide',

  className?: string,
) {
  return cn(uiConfig.container.base, uiConfig.container[width], className);
}
