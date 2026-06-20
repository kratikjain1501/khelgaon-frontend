import { ApiError } from '@/lib/api/client';
import { toast } from '@/stores/toast.store';

export function notifySuccess(message: string, title = 'Success') {
  toast.success(message, title);
}

export function notifyError(
  error: unknown,
  fallback = 'Something went wrong',
  title = 'Error',
) {
  if (error instanceof ApiError) {
    toast.error(error.message, title);
    return;
  }

  if (error instanceof Error && error.message.trim()) {
    toast.error(error.message, title);
    return;
  }

  toast.error(fallback, title);
}

export function notifyInfo(message: string, title = 'Info') {
  toast.info(message, title);
}
