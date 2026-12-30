import { useEffect, useState } from 'react';
import { ApiError } from '@/lib/api/client';

const PAYMENT_CHECKOUT_IN_PROGRESS_CODE = 'PAYMENT_CHECKOUT_IN_PROGRESS';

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

  return (
    <div className="alert-error space-y-2" role="alert">
      <p>{message}</p>
      {canRetry ? (
        <p className="text-sm font-medium">{retryReadyLabel}</p>
      ) : (
        <p className="text-sm font-medium tabular-nums">
          Try again in{' '}
          <span className="font-semibold">{formatRemaining(remaining)}</span>{' '}
          (minutes:seconds)
        </p>
      )}
    </div>
  );
}

export function isPaymentCheckoutInProgressError(
  error: unknown,
): error is ApiError {
  return (
    error instanceof ApiError &&
    error.status === 409 &&
    error.details?.code === PAYMENT_CHECKOUT_IN_PROGRESS_CODE &&
    typeof error.details.expiresAt === 'string'
  );
}

export function getPaymentCheckoutWaitFromError(error: ApiError) {
  const expiresAt = error.details?.expiresAt;
  if (typeof expiresAt !== 'string') {
    return null;
  }

  return {
    message: error.message,
    expiresAt,
  };
}