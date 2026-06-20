import { createPortal } from 'react-dom';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToastStore, type ToastType } from '@/stores/toast.store';

const toastAccent: Record<ToastType, string> = {
  success: 'bg-[var(--theme-status-success)]',
  error: 'bg-[var(--theme-status-danger)]',
  info: 'bg-[var(--theme-status-info)]',
};

const toastTypeClass: Record<ToastType, string> = {
  success: 'toast-success',
  error: 'toast-error',
  info: 'toast-info',
};

const toastIcons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
} as const;

function ToastProgressBar({
  type,
  durationMs,
}: {
  type: ToastType;
  durationMs: number;
}) {
  return (
    <div className="toast-progress-track">
      <div
        className={cn('toast-progress-bar', toastAccent[type])}
        style={{ animationDuration: `${durationMs}ms` }}
      />
    </div>
  );
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  if (typeof document === 'undefined' || toasts.length === 0) {
    return null;
  }

  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[200] flex w-[min(100vw-2rem,22rem)] flex-col gap-3 sm:right-6 sm:bottom-6"
    >
      {toasts.map((item) => {
        const Icon = toastIcons[item.type];

        return (
          <div
            key={item.id}
            className={cn(
              'toast-enter pointer-events-auto relative overflow-hidden rounded-xl border shadow-xl',
              toastTypeClass[item.type],
            )}
            role="status"
          >
            <div
              className={cn(
                'absolute top-0 left-0 h-full w-1',
                toastAccent[item.type],
              )}
            />
            <div className="flex items-start gap-3 px-4 py-3.5 pl-5">
              <Icon className="mt-0.5 size-5 shrink-0" />
              <div className="min-w-0 flex-1">
                {item.title ? (
                  <p className="text-sm leading-none font-semibold">{item.title}</p>
                ) : null}
                <p
                  className={cn(
                    'text-sm leading-snug',
                    item.title ? 'mt-1.5 opacity-90' : 'font-medium',
                  )}
                >
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="rounded-md p-1 opacity-60 transition-opacity hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="size-4" />
              </button>
            </div>
            <ToastProgressBar type={item.type} durationMs={item.durationMs} />
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
