export const DEFAULT_SESSION_IDLE_MINUTES = 30;

export function resolveSessionIdleMs() {
  const raw = import.meta.env.VITE_SESSION_IDLE_MINUTES;
  const minutes =
    raw != null && raw !== ''
      ? Number(raw)
      : DEFAULT_SESSION_IDLE_MINUTES;

  if (Number.isNaN(minutes) || minutes < 5) {
    return DEFAULT_SESSION_IDLE_MINUTES * 60_000;
  }

  return minutes * 60_000;
}

export function isPaymentRoutePath(pathname: string) {
  return (
    pathname.startsWith('/payment/return') ||
    pathname.startsWith('/payment/checkout')
  );
}