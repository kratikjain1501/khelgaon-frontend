import type { AdminPaymentTransactionRecord } from '@/lib/api/payment-transactions';
import { formatDate } from '@/lib/format/date';

function formatAmount(amount: string | null) {
  if (!amount) {
    return '—';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : `₹${numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })}`;
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  let className = 'bg-neutral-100 text-neutral-800';

  if (normalized.includes('success') || normalized === 'paid') {
    className = 'bg-green-100 text-green-800';
  } else if (
    normalized.includes('fail') ||
    normalized.includes('cancel') ||
    normalized.includes('expire')
  ) {
    className = 'bg-red-100 text-red-800';
  } else if (
    normalized.includes('pending') ||
    normalized.includes('init') ||
    normalized.includes('created')
  ) {
    className = 'bg-amber-100 text-amber-900';
  }

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {status}
    </span>
  );
}

type TransactionsTableProps = {
  transactions: AdminPaymentTransactionRecord[];
  page: number;
  limit: number;
};

export function TransactionsTable({
  transactions,
  page,
  limit,
}: TransactionsTableProps) {
  const rowOffset = (page - 1) * limit;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[1100px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Txn ID</th>
            <th className="px-4 py-3 text-left font-medium">Date</th>
            <th className="px-4 py-3 text-left font-medium">User</th>
            <th className="px-4 py-3 text-left font-medium">Mobile</th>
            <th className="px-4 py-3 text-left font-medium">Sport</th>
            <th className="px-4 py-3 text-left font-medium">Enrollment</th>
            <th className="px-4 py-3 text-left font-medium">Booking</th>
            <th className="px-4 py-3 text-right font-medium">Amount</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-left font-medium">Gateway order</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((row, index) => (
            <tr key={row.transactionId} className="border-b last:border-b-0">
              <td className="text-muted-foreground px-4 py-3">
                {rowOffset + index + 1}
              </td>
              <td className="px-4 py-3 font-medium">{row.transactionId}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {formatDate(row.createdOn ?? row.transDate)}
              </td>
              <td className="px-4 py-3">{row.userName}</td>
              <td className="px-4 py-3">{row.mobileNo}</td>
              <td className="px-4 py-3">{row.sportsName ?? '—'}</td>
              <td className="px-4 py-3">
                {row.enrollmentId != null ? row.enrollmentId : '—'}
              </td>
              <td className="px-4 py-3">
                {row.bookingId != null ? row.bookingId : '—'}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {formatAmount(row.amount)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={row.status} />
              </td>
              <td className="text-muted-foreground max-w-[160px] truncate px-4 py-3">
                {row.gatewayOrderId ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}