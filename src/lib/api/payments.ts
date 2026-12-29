import { apiFetch } from '@/lib/api/client';

export interface HdfcGatewayStatusResponse {
  enabled: boolean;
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

export function confirmHdfcPayment(params: {
  orderId: string;
  mobileNo?: string;
}) {
  const search = new URLSearchParams();
  search.set('orderId', params.orderId);
  if (params.mobileNo?.trim()) {
    search.set('mobileNo', params.mobileNo.trim());
  }

  return apiFetch<ConfirmHdfcPaymentResponse>(
    `/payments/hdfc/confirm?${search.toString()}`,
  );
}

/** Authenticated poll — owner mobile or payments admin. */
export function fetchHdfcOrderStatus(orderId: string) {
  return apiFetch<ConfirmHdfcPaymentResponse>(
    `/payments/hdfc/orders/${encodeURIComponent(orderId)}/status`,
  );
}

export type PaymentFulfillmentRecoveryRecord = {
  checkoutId: number;
  gatewayOrderId: string;
  context: 'enrollment' | 'booking';
  mobileNo: string;
  aadharNo: string | null;
  studentName: string | null;
  amount: string;
  gatewayStatus: string | null;
  checkoutStatus: string;
  createdOn: string | null;
};

export function listPaymentFulfillmentRecovery() {
  return apiFetch<PaymentFulfillmentRecoveryRecord[]>(
    '/payments/admin/fulfillment-recovery',
  );
}

export function syncHdfcGatewayOrder(orderId: string) {
  return apiFetch<ConfirmHdfcPaymentResponse>(
    `/payments/hdfc/orders/${encodeURIComponent(orderId.trim())}/sync`,
    { method: 'POST' },
  );
}