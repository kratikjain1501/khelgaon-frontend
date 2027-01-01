import { useEffect, useState } from 'react';
import { ApiError } from '@/lib/api/client';

const PAYMENT_CHECKOUT_IN_PROGRESS_CODE = 'PAYMENT_CHECKOUT_IN_PROGRESS';

/** Matches backend `PAYMENT_CHECKOUT_TTL_MINUTES` default when API omits expiresAt. */
const DEFAULT_CHECKOUT_WAIT_MS =
  (Number(import.meta.env.VITE_PAYMENT_CHECKOUT_TTL_MINUTES) || 15) * 60 * 1000;

function remainingMs(expiresAtIso: string) {
  const end = Date.parse(expiresAtIso);
  if (Number.isNaN(end)) {
    return 0;
  }

  return Math.max(0, end - Date.now());
}

function formatRemaining(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function summarizeCheckoutWaitMessage(message: string) {
  return message
    .replace(/\s*please try again after the timer below,?\s*/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveExpiresAtIso(error: ApiError): string {
  const raw = error.details?.expiresAt;
  if (typeof raw === 'string' && !Number.isNaN(Date.parse(raw))) {
    return raw;
  }

  return new Date(Date.now() + DEFAULT_CHECKOUT_WAIT_MS).toISOString();
}

type PaymentCheckoutWaitMessageProps = {
  message: string;
  expiresAt: string;
  onCanRetry?: () => void;
  retryReadyLabel?: string;
};

export function PaymentCheckoutWaitMessage({
  message,
  expiresAt,
  onCanRetry,
  retryReadyLabel = 'You can try payment again now. Submit the form to continue.',
}: PaymentCheckoutWaitMessageProps) {
  const [remaining, setRemaining] = useState(() => remainingMs(expiresAt));

  useEffect(() => {
    setRemaining(remainingMs(expiresAt));
  }, [expiresAt]);

  useEffect(() => {
    const tick = () => {
      const next = remainingMs(expiresAt);
      setRemaining(next);
      if (next <= 0) {
        onCanRetry?.();
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt, onCanRetry]);

  const canRetry = remaining <= 0;
  const summary = summarizeCheckoutWaitMessage(message);

  return (
    <div className="alert-error space-y-3" role="alert">
      <p className="text-sm">{summary}</p>
      {canRetry ? (
        <p className="text-sm font-medium">{retryReadyLabel}</p>
      ) : (
        <div className="rounded-lg border border-red-200/80 bg-white/60 px-4 py-3">
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Time left before you can pay again
          </p>
          <p
            className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-red-900"
            aria-live="polite"
            aria-atomic="true"
          >
            {formatRemaining(remaining)}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">minutes : seconds</p>
        </div>
      )}
    </div>
  );
}

export function isPaymentCheckoutInProgressError(
  error: unknown,
): error is ApiError {
  if (!(error instanceof ApiError) || error.status !== 409) {
    return false;
  }

  if (error.details?.code === PAYMENT_CHECKOUT_IN_PROGRESS_CODE) {
    return true;
  }

  return /payment is already in progress/i.test(error.message);
}

export function getPaymentCheckoutWaitFromError(error: ApiError) {
  if (!isPaymentCheckoutInProgressError(error)) {
    return null;
  }

  return {
    message: error.message,
    expiresAt: resolveExpiresAtIso(error),
  };
}