import { notifyError, notifySuccess } from '@/lib/toast';

export type MutationToastAction = 'create' | 'update' | 'delete' | 'save' | 'custom';

const actionTitles: Record<Exclude<MutationToastAction, 'custom'>, string> = {
  create: 'Created',
  update: 'Updated',
  delete: 'Deleted',
  save: 'Saved',
};

function inferAction(message: string): Exclude<MutationToastAction, 'custom'> | undefined {
  const lower = message.toLowerCase();

  if (lower.includes('deleted')) {
    return 'delete';
  }

  if (lower.includes('updated')) {
    return 'update';
  }

  if (lower.includes('created')) {
    return 'create';
  }

  if (
    lower.includes('saved') ||
    lower.includes('approved') ||
    lower.includes('rejected') ||
    lower.includes('deactivated') ||
    lower.includes('reactivated')
  ) {
    return 'save';
  }

  return undefined;
}

export function withMutationToast<TData = unknown, TVariables = void>(options: {
  successMessage: string;
  successTitle?: string;
  action?: MutationToastAction;
  errorMessage?: string;
  errorTitle?: string;
  onSuccess?: (data: TData, variables: TVariables) => void;
}) {
  const inferred = inferAction(options.successMessage);
  const resolvedAction =
    options.action && options.action !== 'custom' ? options.action : inferred;
  const successTitle =
    options.successTitle ??
    (resolvedAction ? actionTitles[resolvedAction] : 'Success');

  return {
    onSuccess: (data: TData, variables: TVariables) => {
      options.onSuccess?.(data, variables);
      notifySuccess(options.successMessage, successTitle);
    },
    onError: (error: unknown) => {
      notifyError(
        error,
        options.errorMessage ?? 'Action failed. Please try again.',
        options.errorTitle ?? 'Failed',
      );
    },
  };
}
