/**
 * Semantic UI class names — all colors resolve from `styles/theme.css`.
 * Use these instead of hardcoded Tailwind color utilities (bg-red-50, etc.).
 */
export const themeClasses = {
  alert: {
    success: 'alert-success',
    error: 'alert-error',
    warning: 'alert-warning',
    info: 'alert-info',
    successSm: 'alert-success-sm',
    errorSm: 'alert-error-sm',
    warningSm: 'alert-warning-sm',
    infoSm: 'alert-info-sm',
  },
  badge: {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
    neutral: 'badge-neutral',
  },
  link: 'text-link',
  rowSelected: 'row-selected',
  rowEditing: 'row-editing',
  surfaceHighlight: 'surface-highlight',
  statusDot: {
    pending: 'status-dot-pending',
    approved: 'status-dot-approved',
    rejected: 'status-dot-rejected',
  },
} as const;
