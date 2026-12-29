import { CalendarPlus, UserCheck, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { StudentEnrollmentRecord } from '@/lib/api/enrollment';
import { formatDate } from '@/lib/format/date';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';

function PaymentDueBadge({
  status,
}: {
  status: StudentEnrollmentRecord['paymentDueStatus'];
}) {
  if (!status || status === 'not_applicable') {
    return <span className="text-muted-foreground">—</span>;
  }

  const labels = {
    inactive: { text: 'Inactive', className: 'bg-neutral-100 text-neutral-700' },
    ok: { text: 'Paid', className: 'bg-green-100 text-green-800' },
    due_soon: { text: 'Due soon', className: 'bg-amber-100 text-amber-900' },
    overdue: { text: 'Fees overdue', className: 'bg-red-100 text-red-800' },
  } as const;

  const item = labels[status];

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${item.className}`}
    >
      {item.text}
    </span>
  );
}

function formatAmount(amount: string | null) {
  if (!amount) {
    return '—';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

type EnrollmentsTableProps = {
  enrollments: StudentEnrollmentRecord[];
  page: number;
  limit: number;
  selectedEnrollmentId: number | null;
  canManage?: boolean;
  onExtend: (enrollment: StudentEnrollmentRecord) => void;
  onDeactivate: (enrollment: StudentEnrollmentRecord) => void;
  onActivate: (enrollment: StudentEnrollmentRecord) => void;
};

export function EnrollmentsTable({
  enrollments,
  page,
  limit,
  selectedEnrollmentId,
  canManage = true,
  onExtend,
  onDeactivate,
  onActivate,
}: EnrollmentsTableProps) {
  const rowOffset = (page - 1) * limit;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[1200px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Student</th>
            <th className="px-4 py-3 text-left font-medium">Aadhar</th>
            <th className="px-4 py-3 text-left font-medium">Mobile</th>
            <th className="px-4 py-3 text-left font-medium">Sport</th>
            <th className="px-4 py-3 text-left font-medium">Sub-Category</th>
            <th className="px-4 py-3 text-left font-medium">Fee Period</th>
            <th className="px-4 py-3 text-left font-medium">Slot ID</th>
            <th className="px-4 py-3 text-left font-medium">Start Date</th>
            <th className="px-4 py-3 text-left font-medium">Valid Till</th>
            <th className="px-4 py-3 text-left font-medium">Fee Status</th>
            <th className="px-4 py-3 text-left font-medium">Fee Paid</th>
            <th className="px-4 py-3 text-left font-medium">Payment</th>
            <th className="px-4 py-3 text-left font-medium">Remarks</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            {canManage ? (
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {enrollments.map((enrollment, index) => {
            const isSelected = selectedEnrollmentId === enrollment.enrollmentId;
            const isActive = enrollment.isActive === 1;
            const showExtend = enrollment.canExtend ?? isActive;
            const showActivate =
              !isActive && (enrollment.canActivate ?? false);
            const showDeactivate = isActive;

            return (
              <tr
                key={enrollment.enrollmentId}
                className={`border-b last:border-b-0 ${isSelected ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">
                  {rowOffset + index + 1}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{enrollment.studentName}</div>
                  <div className="text-muted-foreground text-xs">
                    Father: {enrollment.fatherName}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {formatAadharDisplay(enrollment.aadharNo)}
                </td>
                <td className="px-4 py-3">{enrollment.mobileNo}</td>
                <td className="px-4 py-3">{enrollment.sportsName ?? '—'}</td>
                <td className="px-4 py-3">{enrollment.categoryName ?? '—'}</td>
                <td className="px-4 py-3">{enrollment.periodName ?? '—'}</td>
                <td className="px-4 py-3 tabular-nums">
                  {enrollment.slotId ?? '—'}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(enrollment.startDate)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(enrollment.endDate)}
                </td>
                <td className="px-4 py-3">
                  <PaymentDueBadge status={enrollment.paymentDueStatus} />
                </td>
              <td className="px-4 py-3 font-medium">
                Rs {formatAmount(enrollment.totalFee)}
              </td>
              <td className="px-4 py-3">
                <div>{enrollment.transactionStatus ?? '—'}</div>
                {enrollment.transactionId ? (
                  <div className="text-muted-foreground text-xs">
                    Txn #{enrollment.transactionId}
                  </div>
                ) : null}
              </td>
              <td className="max-w-[220px] px-4 py-3">
                <span className="line-clamp-3 whitespace-pre-wrap">
                  {enrollment.remarks ?? '—'}
                </span>
              </td>
              <td className="px-4 py-3">
                  <span
                    className={
                      isActive
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                {canManage ? (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {showExtend ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onExtend(enrollment)}
                        >
                          <CalendarPlus className="size-3.5" />
                          Extend
                        </Button>
                      ) : null}
                      {showDeactivate ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => onDeactivate(enrollment)}
                        >
                          <UserX className="size-3.5" />
                          Deactivate
                        </Button>
                      ) : null}
                      {showActivate ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-green-700 hover:text-green-800"
                          onClick={() => onActivate(enrollment)}
                        >
                          <UserCheck className="size-3.5" />
                          Activate
                        </Button>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
