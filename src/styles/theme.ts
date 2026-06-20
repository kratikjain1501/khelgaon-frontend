/**
 * Khelgaon theme reference (TypeScript).
 *
 * ⚠️  Colors → `theme.css` (single source of truth for colors)
 * ⚠️  Layout/spacing/typography → `ui-config.ts` (single source for rhythm)
 *     Edit those two files to retheme and respace the entire application.
 */

export const themeTokens = {
  primary: '--theme-primary',
  primaryHover: '--theme-primary-hover',
  primaryForeground: '--theme-primary-foreground',

  secondary: '--theme-secondary',
  secondaryHover: '--theme-secondary-hover',
  secondaryForeground: '--theme-secondary-foreground',

  accent: '--theme-accent',
  accentHover: '--theme-accent-hover',
  accentForeground: '--theme-accent-foreground',

  buttonBg: '--theme-button-bg',
  buttonBgHover: '--theme-button-bg-hover',
  buttonFg: '--theme-button-fg',

  statusSuccess: '--theme-status-success',
  statusWarning: '--theme-status-warning',
  statusDanger: '--theme-status-danger',
  statusInfo: '--theme-status-info',

  background: '--theme-background',
  card: '--theme-card',
  foreground: '--theme-foreground',
  mutedForeground: '--theme-muted-foreground',
  border: '--theme-border',

  sidebarBg: '--theme-sidebar-bg',
  sidebarFg: '--theme-sidebar-fg',
  sidebarActive: '--theme-sidebar-active',
} as const;

/** Read a theme CSS variable at runtime (e.g. for charts/canvas). */
export function getThemeColor(token: keyof typeof themeTokens) {
  if (typeof document === 'undefined') {
    return '';
  }

  return getComputedStyle(document.documentElement)
    .getPropertyValue(themeTokens[token])
    .trim();
}

export type ThemeToken = keyof typeof themeTokens;
