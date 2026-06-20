import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { getMyEnrollments } from '@/lib/api/enrollment';
import { ApiError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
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

export function MyEnrollmentsPage() {
  const user = useAuthStore((state) => state.user);

  const enrollmentsQuery = useQuery({
    queryKey: ['my-enrollments', user?.mobileNo],
    queryFn: getMyEnrollments,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">My Enrollments</h1>
          <p className="mt-1 text-sm text-neutral-600">
            All students linked to mobile number{' '}
            <span className="font-semibold">{user?.mobileNo}</span>.
          </p>
        </div>
        <Button asChild>
          <Link to="/enroll" search={{ sportId: undefined }}>
            Enroll yourself or family
          </Link>
        </Button>
      </div>

      {enrollmentsQuery.isLoading ? (
        <p className="text-sm text-neutral-600">Loading enrollments...</p>
      ) : null}

      {enrollmentsQuery.isError ? (
        <p className="alert-error">
          {enrollmentsQuery.error instanceof ApiError
            ? enrollmentsQuery.error.message
            : 'Unable to load enrollments.'}
        </p>
      ) : null}

      {enrollmentsQuery.data?.length === 0 ? (
        <div className="alert-warning">
          <p>No enrollments found for this mobile number yet.</p>
          <p className="mt-2">
            <Link
              to="/enroll"
              search={{ sportId: undefined }}
              className="text-link"
            >
              Start a new enrollment
            </Link>
          </p>
        </div>
      ) : null}

      {enrollmentsQuery.data && enrollmentsQuery.data.length > 0 ? (
        <div className="grid gap-4">
          {enrollmentsQuery.data.map((record) => (
            <article
              key={record.enrollmentId}
              className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    {record.studentName}
                  </h2>
                  <p className="text-sm text-neutral-600">
                    Father: {record.fatherName}
                  </p>
                </div>
                <span className="badge-id">
                  Enrollment #{record.enrollmentId}
                </span>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-neutral-500">Sport</dt>
                  <dd className="font-medium text-neutral-900">
                    {record.sportsName ?? '-'}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Sub-Category</dt>
                  <dd className="font-medium text-neutral-900">
                    {record.categoryName ?? 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Period</dt>
                  <dd className="font-medium text-neutral-900">
                    {record.periodName ?? '-'}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Aadhar</dt>
                  <dd className="font-medium text-neutral-900">{record.aadharNo}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Start Date</dt>
                  <dd className="font-medium text-neutral-900">{record.startDate}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">End Date</dt>
                  <dd className="font-medium text-neutral-900">{record.endDate}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Total Fee</dt>
                  <dd className="font-medium text-neutral-900">
                    Rs {formatAmount(record.totalFee)}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Status</dt>
                  <dd className="font-medium text-neutral-900">
                    {record.isActive === 1 ? 'Active' : 'Inactive'}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
