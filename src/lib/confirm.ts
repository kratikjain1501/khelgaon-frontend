import type { ConfirmDialogOptions } from '@/stores/confirm-dialog.store';
import { useConfirmDialogStore } from '@/stores/confirm-dialog.store';

export function confirmAction(options: ConfirmDialogOptions): Promise<boolean> {
  return useConfirmDialogStore.getState().requestConfirm({
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    variant: 'default',
    ...options,
  });
}

export function confirmDelete(options: {
  itemName: string;
  entityLabel?: string;
  description?: string;
}): Promise<boolean> {
  const label = options.entityLabel ?? 'item';

  return confirmAction({
    title: `Delete ${label}?`,
    description:
      options.description ??
      `Are you sure you want to delete "${options.itemName}"? This action cannot be undone.`,
    confirmLabel: 'Delete',
    cancelLabel: 'Cancel',
    variant: 'danger',
  });
}

export function confirmDeactivate(userName: string): Promise<boolean> {
  return confirmAction({
    title: 'Deactivate user?',
    description: `Deactivate ${userName}? All sport enrollments for this user will be deactivated immediately. Remaining paid days on those enrollments will not carry over. They will not be able to log in until the account is reactivated.`,
    confirmLabel: 'Deactivate',
    cancelLabel: 'Cancel',
    variant: 'danger',
  });
}
