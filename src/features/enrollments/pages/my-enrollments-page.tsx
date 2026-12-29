import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import {
  getMyEnrollments,
  getMyPaymentHistory,
} from '@/lib/api/enrollment';
import { ApiError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { formatDate, formatDateTime } from '@/lib/format/date';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { useAuthStore } from '@/stores/auth.store';

function formatAmount(amount: string | null) {
  if (!amount) {
    return '-';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

function DueBadge({
  status,
}: {
  status:
    | 'inactive'
    | 'not_applicable'
    | 'ok'
    | 'due_soon'
    | 'overdue'
    | undefined;
}) {
  if (!status || status === 'not_applicable') {
    return null;
  }

  const styles = {
    inactive: 'bg-neutral-100 text-neutral-700 ring-neutral-200',
    ok: 'bg-emerald-100 text-emerald-900 ring-emerald-200',
    due_soon: 'bg-amber-100 text-amber-950 ring-amber-200',
    overdue: 'bg-red-100 text-red-900 ring-red-200',
  } as const;

  const labels = {
    inactive: 'Inactive',
    ok: 'Active',
    due_soon: 'Fees due soon',
    overdue: 'Fees overdue',
  } as const;

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export function MyEnrollmentsPage() {
  const user = useAuthStore((state) => state.user);

  const enrollmentsQuery = useQuery({
    queryKey: ['my-enrollments', user?.mobileNo],
    queryFn: getMyEnrollments,
  });

  const historyQuery = useQuery({
    queryKey: ['my-payment-history', user?.mobileNo],
    queryFn: getMyPaymentHistory,
  });

  const records = enrollmentsQuery.data ?? [];
  const dueSoon = records.filter(
    (row) =>
      row.paymentDueStatus === 'due_soon' || row.paymentDueStatus === 'overdue',
  );
  const canRenewCount = records.filter((row) => row.canRenew).length;
  const inactiveRecords = records.filter(
    (row) => row.isActive !== 1 && row.canEnrollFresh === true,
  );

  return (
    <div className="space-y-8">
      <MemberPageHero
        title="My Enrollments"
        description={
          <>
            All students linked to contact mobile{' '}
            <span className="font-semibold text-white">{user?.mobileNo}</span>.
            Same mobile can list multiple family members — each enrollment shows
            student name and Aadhar.
          </>
        }
        actions={
          <Button
            asChild
            variant="secondary"
            className="border-0 bg-white/95 text-emerald-900 hover:bg-white"
          >
            <Link to="/enroll" search={{ sportId: undefined }}>
              New enrollment
            </Link>
          </Button>
        }
      />

      {records.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total enrollments" value={String(records.length)} />
          <StatCard
            label="Need attention"
            value={String(dueSoon.length)}
            tone={dueSoon.length > 0 ? 'warn' : 'default'}
          />
          <StatCard
            label="Ready to renew"
            value={String(canRenewCount)}
            tone={canRenewCount > 0 ? 'accent' : 'default'}
          />
        </div>
      ) : null}

      {inactiveRecords.length > 0 ? (
        <div className="rounded-2xl border border-neutral-300/80 bg-neutral-50 p-5 text-sm text-neutral-900 shadow-sm">
          <p className="font-semibold">Deactivated enrollment</p>
          <p className="mt-2 text-neutral-700">
            If coach or admin deactivated an enrollment, it no longer counts as
            active. Use <strong>Enroll fresh</strong> — period and registration
            fee start from the payment date; you do not pay for days while
            deactivated. If admin re-activates without a new payment, the same
            end date applies until you renew after it ends.
          </p>
          <p className="mt-3">
            <Link
              to="/enroll"
              search={{ sportId: undefined }}
              className="text-link font-semibold"
            >
              Start new enrollment
            </Link>
          </p>
        </div>
      ) : null}

      {dueSoon.length > 0 ? (
        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50 p-5 text-sm text-amber-950 shadow-sm">
          <p className="font-semibold">Payment attention</p>
          <ul className="mt-3 space-y-2">
            {dueSoon.map((row) => (
              <li
                key={row.enrollmentId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/60 px-3 py-2"
              >
                <span>
                  <strong>{row.studentName}</strong> · {row.sportsName} — valid
                  until <strong>{formatDate(row.endDate)}</strong>
                </span>
                {row.canRenew ? (
                  <Link
                    to="/renew/$enrollmentId"
                    params={{ enrollmentId: String(row.enrollmentId) }}
                    className="text-primary text-sm font-semibold underline"
                  >
                    Renew
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {enrollmentsQuery.isLoading ? (
        <p className="text-muted-foreground text-sm">Loading enrollments…</p>
      ) : null}

      {enrollmentsQuery.isError ? (
        <p className="alert-error">
          {enrollmentsQuery.error instanceof ApiError
            ? enrollmentsQuery.error.message
            : 'Unable to load enrollments.'}
        </p>
      ) : null}

      {enrollmentsQuery.data?.length === 0 ? (
        <div className="alert-warning rounded-2xl">
          <p>No enrollments on this mobile yet.</p>
          <p className="mt-2 text-sm">
            Enroll yourself or a family member — use the same mobile and a{' '}
            <strong>unique Aadhar</strong> per student.
          </p>
          <p className="mt-3">
            <Link
              to="/enroll"
              search={{ sportId: undefined }}
              className="text-link font-medium"
            >
              Start enrollment
            </Link>
          </p>
        </div>
      ) : null}

      {records.length > 0 ? (
        <div className="grid gap-5">
          {records.map((record) => (
            <article
              key={record.enrollmentId}
              className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-sm ring-1 ring-neutral-100 transition-shadow hover:shadow-md"
            >
              <div className="border-b border-neutral-100 bg-gradient-to-r from-neutral-50 to-white px-4 py-4 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-neutral-900">
                        {record.studentName}
                      </h2>
                      <DueBadge status={record.paymentDueStatus} />
                    </div>
                    <p className="mt-1 text-sm text-neutral-600">
                      <span className="text-neutral-500">Aadhar:</span>{' '}
                      <span className="font-mono font-medium text-neutral-800">
                        {formatAadharDisplay(record.aadharNo)}
                      </span>
                      <span className="mx-2 text-neutral-300">|</span>
                      Father: {record.fatherName}
                    </p>
                    <p className="mt-1 text-sm font-medium text-emerald-800">
                      {record.sportsName ?? 'Sport'}
                      {record.categoryName ? ` · ${record.categoryName}` : ''}
                    </p>
                    {record.roleLabels && record.roleLabels.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {record.roleLabels.map((label) => (
                          <span
                            key={label}
                            className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-900 dark:bg-violet-950/50 dark:text-violet-100"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {record.isActive !== 1 && record.canEnrollFresh ? (
                    <Button asChild size="sm" variant="secondary" className="shadow-sm">
                      <Link to="/enroll" search={{ sportId: undefined }}>
                        Enroll fresh
                      </Link>
                    </Button>
                  ) : record.canRenew ? (
                    <Button asChild size="sm" className="shadow-sm">
                      <Link
                        to="/renew/$enrollmentId"
                        params={{
                          enrollmentId: String(record.enrollmentId),
                        }}
                      >
                        Renew & pay
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>

              <dl className="grid gap-4 px-4 py-5 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                <div>
                  <dt className="text-neutral-500">Valid until</dt>
                  <dd className="text-lg font-semibold text-neutral-900">
                    {formatDate(record.endDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Period</dt>
                  <dd className="font-medium">{record.periodName ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Started</dt>
                  <dd>{formatDate(record.startDate)}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Account status</dt>
                  <dd>{record.isActive === 1 ? 'Active' : 'Inactive'}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Last paid</dt>
                  <dd>Rs {formatAmount(record.totalFee)}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Enrollment #</dt>
                  <dd className="font-mono text-xs">{record.enrollmentId}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-neutral-500">Contact mobile on record</dt>
                  <dd>{record.mobileNo}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-neutral-900">Payment history</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Successful enrollments and renewals for this mobile.
          </p>
        </div>

        {historyQuery.isLoading ? (
          <p className="text-muted-foreground text-sm">Loading history…</p>
        ) : null}

        {historyQuery.data && historyQuery.data.length === 0 ? (
          <p className="text-muted-foreground text-sm">No payments recorded yet.</p>
        ) : null}

        {historyQuery.data && historyQuery.data.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted/60 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Paid on</th>
                  <th className="px-4 py-3 text-left font-semibold">Student</th>
                  <th className="px-4 py-3 text-left font-semibold">Sport</th>
                  <th className="px-4 py-3 text-left font-semibold">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold">Valid</th>
                </tr>
              </thead>
              <tbody>
                {historyQuery.data.map((row) => (
                  <tr
                    key={row.ledgerId}
                    className="border-b last:border-b-0 hover:bg-neutral-50/80"
                  >
                    <td className="px-4 py-3">{formatDateTime(row.paidAt)}</td>
                    <td className="px-4 py-3 font-medium">{row.studentName}</td>
                    <td className="px-4 py-3">{row.sportsName ?? '—'}</td>
                    <td className="px-4 py-3 font-semibold">
                      Rs {formatAmount(row.amount)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-neutral-600">
                      {formatDate(row.coverageStart)} –{' '}
                      {formatDate(row.coverageEnd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'warn' | 'accent';
}) {
  const toneClass =
    tone === 'warn'
      ? 'border-amber-200 bg-amber-50/80'
      : tone === 'accent'
        ? 'border-emerald-200 bg-emerald-50/80'
        : 'border-neutral-200 bg-white';

  return (
    <div
      className={`rounded-2xl border px-5 py-4 shadow-sm ${toneClass}`}
    >
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        {label}
      </p>
      <p className="mt-1 text-3xl font-bold text-neutral-900">{value}</p>
    </div>
  );
}