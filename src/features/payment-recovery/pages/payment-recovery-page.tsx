import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/client';
import {
  listPaymentFulfillmentRecovery,
  syncHdfcGatewayOrder,
  type PaymentFulfillmentRecoveryRecord,
} from '@/lib/api/payments';
import { formatDate } from '@/lib/format/date';
import { toast } from '@/stores/toast.store';

function formatAmount(amount: string) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) {
    return amount;
  }

  return `₹${numeric.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function RecoveryRowActions({
  row,
  onSynced,
}: {
  row: PaymentFulfillmentRecoveryRecord;
  onSynced: () => void;
}) {
  const syncMutation = useMutation({
    mutationFn: () => syncHdfcGatewayOrder(row.gatewayOrderId),
    onSuccess: (result) => {
      if (result.fulfillmentCompleted && result.referenceId != null) {
        toast.success(
          row.context === 'enrollment'
            ? `Enrollment #${result.referenceId} created.`
            : `Booking #${result.referenceId} confirmed.`,
        );
      } else if (result.paymentStatus === 'Paid') {
        toast.info(
          'Payment is confirmed at the bank. Fulfillment did not complete — check enrollment rules or server logs.',
        );
      } else {
        toast.info(
          `Bank status: ${result.gatewayStatus ?? result.paymentStatus ?? 'unknown'}`,
        );
      }

      onSynced();
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Sync failed. Please try again.',
      );
    },
  });

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={syncMutation.isPending}
      onClick={() => syncMutation.mutate()}
    >
      {syncMutation.isPending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        <RefreshCw className="size-4" aria-hidden />
      )}
      <span className="ml-2">Resync</span>
    </Button>
  );
}

export function PaymentRecoveryPage() {
  const queryClient = useQueryClient();
  const [manualOrderId, setManualOrderId] = useState('');

  const manualSyncMutation = useMutation({
    mutationFn: (orderId: string) => syncHdfcGatewayOrder(orderId),
    onSuccess: (result) => {
      if (result.fulfillmentCompleted && result.referenceId != null) {
        toast.success(
          result.context === 'booking'
            ? `Booking #${result.referenceId} confirmed.`
            : `Enrollment #${result.referenceId} created.`,
        );
      } else if (result.paymentStatus === 'Paid') {
        toast.info(
          'Bank shows paid. If enrollment or booking is still missing, check server rules (slot full, duplicate sport, etc.).',
        );
      } else {
        toast.info(
          `Bank status: ${result.gatewayStatus ?? result.paymentStatus ?? 'unknown'}`,
        );
      }

      setManualOrderId('');
      void queryClient.invalidateQueries({
        queryKey: ['payment-fulfillment-recovery'],
      });
    },
    onError: (syncError) => {
      toast.error(
        syncError instanceof ApiError
          ? syncError.message
          : 'Sync failed. Please try again.',
      );
    },
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['payment-fulfillment-recovery'],
    queryFn: listPaymentFulfillmentRecovery,
  });

  const rows = data ?? [];

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load recovery queue.';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="ui-page-title">Payment recovery</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Paid at HDFC but enrollment or booking was not created. Resync one
            order at a time — successful rows disappear from this list.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          {isFetching ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <RefreshCw className="size-4" aria-hidden />
          )}
          <span className="ml-2">Refresh list</span>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sync by order ID</CardTitle>
          <CardDescription>
            If the order is not in the table below yet (for example before the
            first bank status was saved), enter the gateway order ID from the
            customer (starts with KG).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <label className="min-w-[16rem] flex-1 text-sm">
            <span className="mb-1 block font-medium">Gateway order ID</span>
            <input
              className="border-input bg-background w-full rounded-md border px-3 py-2 font-mono text-sm"
              value={manualOrderId}
              onChange={(event) => setManualOrderId(event.target.value)}
              placeholder="KG…"
              autoComplete="off"
            />
          </label>
          <Button
            type="button"
            disabled={
              manualSyncMutation.isPending || !manualOrderId.trim()
            }
            onClick={() => manualSyncMutation.mutate(manualOrderId.trim())}
          >
            {manualSyncMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : null}
            <span className={manualSyncMutation.isPending ? 'ml-2' : ''}>
              Resync
            </span>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Needs resync</CardTitle>
          <CardDescription>
            Only orders that are charged at the gateway but not fulfilled in
            Khelgaon. Completed enrollments and bookings are not listed here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : isError ? (
            <p className="text-destructive text-sm">{errorMessage}</p>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No orders need recovery right now.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[960px] text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Order ID</th>
                    <th className="px-4 py-3 text-left font-medium">Type</th>
                    <th className="px-4 py-3 text-left font-medium">Mobile</th>
                    <th className="px-4 py-3 text-left font-medium">Aadhaar</th>
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                    <th className="px-4 py-3 text-left font-medium">Bank</th>
                    <th className="px-4 py-3 text-left font-medium">Created</th>
                    <th className="px-4 py-3 text-left font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.checkoutId}
                      className="border-b last:border-b-0"
                    >
                      <td className="px-4 py-3 font-mono text-xs">
                        {row.gatewayOrderId}
                      </td>
                      <td className="px-4 py-3 capitalize">{row.context}</td>
                      <td className="px-4 py-3">{row.mobileNo}</td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {row.aadharNo ?? '—'}
                      </td>
                      <td className="px-4 py-3">{row.studentName ?? '—'}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatAmount(row.amount)}
                      </td>
                      <td className="px-4 py-3">
                        {row.gatewayStatus ?? '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.createdOn ? formatDate(row.createdOn) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <RecoveryRowActions
                          row={row}
                          onSynced={() => {
                            void queryClient.invalidateQueries({
                              queryKey: ['payment-fulfillment-recovery'],
                            });
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}