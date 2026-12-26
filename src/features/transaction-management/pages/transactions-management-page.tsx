import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SuperAdminCsvExportButton } from '@/components/admin/super-admin-csv-export-button';
import {
  TransactionFilters,
  type TransactionFiltersState,
} from '@/features/transaction-management/components/transaction-filters';
import { TransactionsPagination } from '@/features/transaction-management/components/transactions-pagination';
import { TransactionsTable } from '@/features/transaction-management/components/transactions-table';
import { useAdminPaymentTransactions } from '@/features/transaction-management/hooks/use-admin-payment-transactions';
import { adminPaymentTransactionsExportPath } from '@/lib/api/payment-transactions';
import { ApiError } from '@/lib/api/client';
import {
  canExportAdminExcel,
  hasPermission,
  PERMISSIONS,
} from '@/lib/auth/permissions';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { useAuthStore } from '@/stores/auth.store';

const DEFAULT_LIMIT = 20;

const emptyFilters: TransactionFiltersState = {
  page: 1,
  limit: DEFAULT_LIMIT,
};

export function TransactionsManagementPage() {
  const authUser = useAuthStore((state) => state.user);
  const showExport =
    canExportAdminExcel(authUser) ||
    hasPermission(authUser, PERMISSIONS.PAYMENTS_MANAGE);
  const { data: sports = [] } = useSportsList();
  const [draftFilters, setDraftFilters] =
    useState<TransactionFiltersState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<TransactionFiltersState>(emptyFilters);
  const exportButton = showExport ? (
    <SuperAdminCsvExportButton
      path={adminPaymentTransactionsExportPath(appliedFilters)}
      fallbackFilename="transactions.xlsx"
    />
  ) : null;

  const { data, isLoading, isError, error } =
    useAdminPaymentTransactions(appliedFilters);

  const transactions = data?.data ?? [];
  const meta = data?.meta;
  const total = meta?.total ?? 0;

  const handleApplyFilters = () => {
    setAppliedFilters({
      ...draftFilters,
      page: 1,
      limit: DEFAULT_LIMIT,
    });
  };

  const handleResetFilters = () => {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const handlePageChange = (page: number) => {
    setAppliedFilters((current) => ({ ...current, page }));
  };

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load transactions.';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Transactions</h1>
        <p className="text-muted-foreground text-sm">
          All payment transactions, newest first. Filter by sport, enrollment ID,
          mobile, or status.
        </p>
      </div>

      <TransactionFilters
        filters={draftFilters}
        sports={sports}
        onChange={setDraftFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        exportAction={exportButton}
      />

      <Card>
        <CardHeader>
          <CardTitle>Payment ledger</CardTitle>
          <CardDescription>
            {total > 0
              ? `${total} transaction${total === 1 ? '' : 's'} matching your filters`
              : 'No transactions to show yet.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading transactions…</p>
          ) : isError ? (
            <p className="text-destructive text-sm">{errorMessage}</p>
          ) : transactions.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No transactions match the current filters.
            </p>
          ) : (
            <>
              <TransactionsTable
                transactions={transactions}
                page={appliedFilters.page ?? 1}
                limit={appliedFilters.limit ?? DEFAULT_LIMIT}
              />
              {meta ? (
                <TransactionsPagination
                  meta={meta}
                  onPageChange={handlePageChange}
                />
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}