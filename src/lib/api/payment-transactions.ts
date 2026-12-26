import { apiFetch } from '@/lib/api/client';
import type { PaymentTransactionStatus } from '@/lib/api/payment-transaction-status';
import type { PaginatedMeta } from '@/lib/api/users';

export interface AdminPaymentTransactionRecord {
  transactionId: number;
  transDate: string | null;
  createdOn: string | null;
  amount: string | null;
  status: string;
  gatewayOrderId: string | null;
  userId: number;
  userName: string;
  mobileNo: string;
  sportsId: number | null;
  sportsName: string | null;
  enrollmentId: number | null;
  bookingId: number | null;
}

export interface AdminPaymentTransactionsQuery {
  sportsId?: number;
  enrollmentId?: number;
  mobileNo?: string;
  status?: PaymentTransactionStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedPaymentTransactionsResponse {
  data: AdminPaymentTransactionRecord[];
  meta: PaginatedMeta;
}

export function buildAdminPaymentTransactionsSearchParams(
  query: AdminPaymentTransactionsQuery = {},
) {
  const params = new URLSearchParams();

  if (query.sportsId) params.set('sportsId', String(query.sportsId));
  if (query.enrollmentId) {
    params.set('enrollmentId', String(query.enrollmentId));
  }
  if (query.mobileNo?.trim()) params.set('mobileNo', query.mobileNo.trim());
  if (query.status) params.set('status', query.status);
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  return params;
}

export function adminPaymentTransactionsExportPath(
  query: AdminPaymentTransactionsQuery = {},
) {
  const { page: _page, limit: _limit, ...filters } = query;
  const queryString =
    buildAdminPaymentTransactionsSearchParams(filters).toString();
  return queryString
    ? `/payment-transactions/export?${queryString}`
    : '/payment-transactions/export';
}

export async function getAdminPaymentTransactions(
  query: AdminPaymentTransactionsQuery = {},
) {
  const queryString = buildAdminPaymentTransactionsSearchParams(query).toString();
  const path = queryString
    ? `/payment-transactions?${queryString}`
    : '/payment-transactions';

  return apiFetch<PaginatedPaymentTransactionsResponse>(path);
}