import { WORKFLOW_ACTION_NAMES } from '@/lib/api/booking/bookings';
import { themeClasses } from '@/lib/theme-classes';

const WORKFLOW_STATUS_LABELS: Record<string, string> = {
  [WORKFLOW_ACTION_NAMES.FORWARD_FOR_APPROVAL]: 'Sent for Approval',
  [WORKFLOW_ACTION_NAMES.APPROVED]: 'Approved',
  [WORKFLOW_ACTION_NAMES.REJECTED]: 'Rejected',
  [WORKFLOW_ACTION_NAMES.CANCELLED]: 'Cancelled',
};

export function resolveBookingStatusClassName(statusName: string | null) {
  switch (statusName) {
    case WORKFLOW_ACTION_NAMES.APPROVED:
      return themeClasses.badge.success;
    case WORKFLOW_ACTION_NAMES.FORWARD_FOR_APPROVAL:
      return themeClasses.badge.warning;
    case WORKFLOW_ACTION_NAMES.REJECTED:
      return themeClasses.badge.danger;
    case WORKFLOW_ACTION_NAMES.CANCELLED:
      return themeClasses.badge.neutral;
    default:
      return themeClasses.badge.neutral;
  }
}

export function formatBookingStatusLabel(
  statusName: string | null,
  statusId: number,
) {
  if (!statusName) {
    return `Status #${statusId}`;
  }

  return WORKFLOW_STATUS_LABELS[statusName] ?? statusName;
}

export function isTerminalBookingWorkflow(statusName: string | null | undefined) {
  return (
    statusName === WORKFLOW_ACTION_NAMES.REJECTED ||
    statusName === WORKFLOW_ACTION_NAMES.CANCELLED
  );
}
