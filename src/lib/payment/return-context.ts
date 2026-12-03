import type { PaymentContext } from '@/lib/payment/session-keys';

const SNAPSHOT_KEY = 'khelgaon_payment_return_snapshot';

export type PaymentReturnSnapshot = {
  orderId: string;
  mobileNo: string;
  context: PaymentContext;
};

export function savePaymentReturnSnapshot(snapshot: PaymentReturnSnapshot) {
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export function readPaymentReturnSnapshot(): PaymentReturnSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as PaymentReturnSnapshot;

    if (!parsed.orderId?.trim() || !parsed.mobileNo?.trim()) {
      return null;
    }

    return {
      orderId: parsed.orderId.trim(),
      mobileNo: parsed.mobileNo.trim(),
      context: parsed.context === 'booking' ? 'booking' : 'enrollment',
    };
  } catch {
    return null;
  }
}

export function clearPaymentReturnSnapshot() {
  localStorage.removeItem(SNAPSHOT_KEY);
}

export function readPaymentReturnParamsFromWindow() {
  const params = new URLSearchParams(window.location.search);

  return {
    orderId:
      params.get('orderId')?.trim() ?? params.get('order_id')?.trim() ?? undefined,
    mobileNo: params.get('mobileNo')?.trim() ?? undefined,
  };
}