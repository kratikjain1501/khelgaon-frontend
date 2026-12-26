import { useQuery } from '@tanstack/react-query';
import {
  getAdminPaymentTransactions,
  type AdminPaymentTransactionsQuery,
} from '@/lib/api/payment-transactions';

export function adminPaymentTransactionsQueryKey(
  query: AdminPaymentTransactionsQuery,
) {
  return ['admin-payment-transactions', query] as const;
}

export function useAdminPaymentTransactions(
  query: AdminPaymentTransactionsQuery,
) {
  return useQuery({
    queryKey: adminPaymentTransactionsQueryKey(query),
    queryFn: () => getAdminPaymentTransactions(query),
  });
}