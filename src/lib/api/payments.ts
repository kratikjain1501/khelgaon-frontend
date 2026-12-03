import { apiFetch } from '@/lib/api/client';

export interface HdfcGatewayStatusResponse {
  enabled: boolean;
}

export interface CreateHdfcPaymentSessionRequest {
  transactionId: number;
  mobileNo: string;
  customerName: string;
  context: 'enrollment' | 'booking';
  description?: string;
}

export interface CreateHdfcPaymentSessionResponse {
  skipped: boolean;
  orderId?: string;
  paymentUrl?: string;
  amount?: string;
  transactionId?: number;
  context?: 'enrollment' | 'booking';
  referenceId?: number;
  reason?: string;
  paymentStatus?: string;
}

export interface ConfirmHdfcPaymentResponse {
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  gatewayStatus: string | null;
  orderId: string | null;
  amount?: string | null;
  txnId?: string | null;
  amountMismatch?: boolean;
  context: 'enrollment' | 'booking' | null;
  referenceId: number | null;
  checkoutOnly?: boolean;
  fulfillmentCompleted?: boolean;
  fulfillmentPending?: boolean;
  checkoutContext?: 'enrollment' | 'booking';
}

export function getHdfcPaymentStatus() {
  return apiFetch<HdfcGatewayStatusResponse>('/payments/hdfc/status');
}

export function createHdfcPaymentSession(
  payload: CreateHdfcPaymentSessionRequest,
) {
  return apiFetch<CreateHdfcPaymentSessionResponse>('/payments/hdfc/session', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function confirmHdfcPayment(params: {
  orderId: string;
  mobileNo: string;
}) {
  const search = new URLSearchParams();
  search.set('orderId', params.orderId);
  search.set('mobileNo', params.mobileNo.trim());

  return apiFetch<ConfirmHdfcPaymentResponse>(
    `/payments/hdfc/confirm?${search.toString()}`,
  );
}

export async function startHdfcPaymentIfNeeded(input: {
  enabled: boolean;
  transactionId: number;
  mobileNo: string;
  customerName: string;
  context: 'enrollment' | 'booking';
  payableAmount: number;
}) {
  if (!input.enabled || input.payableAmount <= 0) {
    return { redirected: false as const };
  }

  const session = await createHdfcPaymentSession({
    transactionId: input.transactionId,
    mobileNo: input.mobileNo.trim(),
    customerName: input.customerName.trim(),
    context: input.context,
  });

  if (session.skipped || !session.paymentUrl) {
    return { redirected: false as const, session };
  }

  sessionStorage.setItem('khelgaon_payment_mobile', input.mobileNo.trim());
  window.location.href = session.paymentUrl;
  return { redirected: true as const, session };
}