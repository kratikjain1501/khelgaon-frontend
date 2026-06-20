import { WORKFLOW_ACTION_NAMES } from '@/lib/api/booking/bookings';
import { themeClasses } from '@/lib/theme-classes';

export function resolveBookingStatusClassName(statusName: string | null) {
  switch (statusName) {
    case WORKFLOW_ACTION_NAMES.APPROVED:
      return themeClasses.badge.success;
    case WORKFLOW_ACTION_NAMES.FORWARD_FOR_APPROVAL:
      return themeClasses.badge.warning;
    case WORKFLOW_ACTION_NAMES.REJECTED:
      return themeClasses.badge.danger;
    default:
      return themeClasses.badge.neutral;
  }
}

export function formatBookingStatusLabel(
  statusName: string | null,
  statusId: number,
) {
  return statusName ?? `Status #${statusId}`;
}
