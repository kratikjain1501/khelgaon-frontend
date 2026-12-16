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
};

/** Persist session for return page, then leave the site for the bank-hosted page. */
export function startHdfcCheckout(input: StartHdfcCheckoutInput) {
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