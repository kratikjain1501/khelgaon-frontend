import {
  PAYMENT_SESSION,
  type PaymentContext,
} from '@/lib/payment/session-keys';
import { savePaymentReturnSnapshot } from '@/lib/payment/return-context';

export type StartHdfcCheckoutInput = {
  paymentUrl: string;
  orderId: string;
  amount: string;
  mobileNo: string;
  context: PaymentContext;
  enrollmentCheckoutToken?: string;
  bookingCheckoutToken?: string;
  enrollmentPhotoUrl?: string;
};

function isAllowedPaymentUrl(paymentUrl: string): boolean {
  try {
    const parsed = new URL(paymentUrl, window.location.origin);

    if (parsed.protocol !== 'https:' && !import.meta.env.DEV) {
      return false;
    }

    const host = parsed.hostname.toLowerCase();
    const allowedHosts = new Set(
      (import.meta.env.VITE_HDFC_PAYMENT_HOST_ALLOWLIST ?? '')
        .split(',')
        .map((entry) => entry.trim().toLowerCase())
        .filter(Boolean),
    );

    if (allowedHosts.size > 0) {
      return allowedHosts.has(host);
    }

    return (
      host.includes('hdfc') ||
      host.includes('smartgateway') ||
      host.includes('juspay')
    );
  } catch {
    return false;
  }
}

/** Persist session for return page, then leave the site for the bank-hosted page. */
export function startHdfcCheckout(input: StartHdfcCheckoutInput) {
  if (!isAllowedPaymentUrl(input.paymentUrl)) {
    throw new Error('Invalid payment redirect URL from server.');
  }

  const mobile = input.mobileNo.trim();

  sessionStorage.setItem(PAYMENT_SESSION.mobile, mobile);
  sessionStorage.setItem(PAYMENT_SESSION.orderId, input.orderId);
  sessionStorage.setItem(PAYMENT_SESSION.paymentUrl, input.paymentUrl);
  sessionStorage.setItem(PAYMENT_SESSION.amount, input.amount);
  sessionStorage.setItem(PAYMENT_SESSION.context, input.context);

  if (input.enrollmentCheckoutToken) {
    sessionStorage.setItem(
      PAYMENT_SESSION.enrollmentCheckoutToken,
      input.enrollmentCheckoutToken,
    );
  }

  if (input.enrollmentPhotoUrl?.trim()) {
    sessionStorage.setItem(
      PAYMENT_SESSION.enrollmentPhotoUrl,
      input.enrollmentPhotoUrl.trim(),
    );
  } else {
    sessionStorage.removeItem(PAYMENT_SESSION.enrollmentPhotoUrl);
  }

  if (input.bookingCheckoutToken) {
    sessionStorage.setItem(
      PAYMENT_SESSION.bookingCheckoutToken,
      input.bookingCheckoutToken,
    );
  }

  savePaymentReturnSnapshot({
    orderId: input.orderId,
    mobileNo: mobile,
    context: input.context,
  });

  window.location.replace(input.paymentUrl);
}