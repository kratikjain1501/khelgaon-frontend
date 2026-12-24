import { Link } from '@tanstack/react-router';
import {
  AlertCircle,
  CalendarClock,
  ClipboardList,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAdminEnrollments } from '@/features/enrollment-management/hooks/use-admin-enrollments';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { ApiError } from '@/lib/api/client';
import type {
  EnrollmentPaymentDueFilter,
  StudentEnrollmentRecord,
} from '@/lib/api/enrollment';
import { getCoachAssignedSportsId } from '@/lib/auth/permissions';
import { formatDate } from '@/lib/format/date';
import { useAuthStore } from '@/stores/auth.store';

const LIST_LIMIT = 8;

function formatAmount(amount: string | null) {
  if (!amount) {
    return '—';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : `Rs ${numericAmount.toLocaleString('en-IN')}`;
}

export function CoachDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: sports = [] } = useSportsList();
  const coachSportsId = getCoachAssignedSportsId(user);
  const sportName =
    sports.find((sport) => sport.sportsId === coachSportsId)?.sportsName ??
    'Your Sport';

  const activeQuery = useAdminEnrollments({ status: 'active', limit: 1 });
  const inactiveQuery = useAdminEnrollments({ status: 'inactive', limit: 1 });
  const overdueQuery = useAdminEnrollments({
    paymentDue: 'overdue',
    limit: LIST_LIMIT,
  });
  const dueSoonQuery = useAdminEnrollments({
    paymentDue: 'due_soon',
    limit: LIST_LIMIT,
  });

  const loadError = [activeQuery, inactiveQuery, overdueQuery, dueSoonQuery].find(
    (query) => query.isError,
  )?.error;
  const overdueTotal = overdueQuery.data?.meta.total ?? 0;

  return (
    <div className="dashboard-fade-in min-w-0 max-w-full space-y-6 sm:space-y-8">
      <section className="from-primary/8 via-card to-card relative overflow-hidden rounded-2xl border bg-gradient-to-r p-4 shadow-sm sm:p-6 lg:p-8">
        <div className="bg-brand-accent/15 absolute -top-10 -right-10 size-40 rounded-full blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-brand-accent text-sm font-semibold tracking-wide uppercase">
              Welcome, {user?.name?.split(' ')[0] ?? 'Coach'}
            </p>
            <h1 className="text-foreground mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {sportName} Coach Dashboard
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
              Students, fee status, and renewals for {sportName}. You only see
              and manage students of your assigned sport.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="bg-card/80">
              <Link to="/manage/enrollments">
                <ClipboardList className="mr-2 size-4" />
                All students
              </Link>
            </Button>
            <Button asChild>
              <Link to="/enroll" search={{ sportId: coachSportsId ?? undefined }}>
                <UserPlus className="mr-2 size-4" />
                Enroll a student
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {loadError ? (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">
              {loadError instanceof ApiError
                ? loadError.message
                : 'Unable to load your sport dashboard.'}
            </p>
          </CardContent>
        </Card>
      ) : null}

      {overdueTotal > 0 ? (
        <div className="alert-banner-warning flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="size-4 shrink-0" />
            {overdueTotal} student{overdueTotal === 1 ? ' has' : 's have'} fees
            overdue
          </div>
          <Button asChild size="sm" variant="outline">
            <Link to="/manage/enrollments" search={{ paymentDue: 'overdue' }}>
              View overdue fees
            </Link>
          </Button>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Students"
          value={activeQuery.data?.meta.total ?? '—'}
          subtitle="Currently enrolled"
          icon={UserCheck}
          gradientClass="stat-card-gradient-blue"
        />
        <StatCard
          title="Fees Overdue"
          value={overdueQuery.data?.meta.total ?? '—'}
          subtitle="Fee period ended, renewal pending"
          icon={AlertCircle}
          gradientClass="stat-card-gradient-rose"
        />
        <StatCard
          title="Fees Due Soon"
          value={dueSoonQuery.data?.meta.total ?? '—'}
          subtitle="Fee period ends within 30 days"
          icon={CalendarClock}
          gradientClass="stat-card-gradient-amber"
        />
        <StatCard
          title="Inactive Students"
          value={inactiveQuery.data?.meta.total ?? '—'}
          subtitle="Deactivated enrollments"
          icon={UserX}
          gradientClass="stat-card-gradient-slate"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <FeeDueCard
          title="Fees Overdue"
          description="Students whose paid period has ended and who have not renewed."
          emptyMessage="No student has overdue fees."
          paymentDue="overdue"
          isLoading={overdueQuery.isLoading}
          enrollments={overdueQuery.data?.data ?? []}
          total={overdueTotal}
        />
        <FeeDueCard
          title="Fees Due in the Next 30 Days"
          description="Students whose paid period ends soon. Remind them to renew."
          emptyMessage="No fees are due in the next 30 days."
          paymentDue="due_soon"
          isLoading={dueSoonQuery.isLoading}
          enrollments={dueSoonQuery.data?.data ?? []}
          total={dueSoonQuery.data?.meta.total ?? 0}
        />
      </section>
    </div>
  );
}

function FeeDueCard({
  title,
  description,
  emptyMessage,
  paymentDue,
  isLoading,
  enrollments,
  total,
}: {
  title: string;
  description: string;
  emptyMessage: string;
  paymentDue: EnrollmentPaymentDueFilter;
  isLoading: boolean;
  enrollments: StudentEnrollmentRecord[];
  total: number;
}) {
  return (
    <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading students...</p>
        ) : null}

        {!isLoading && enrollments.length === 0 ? (
          <p className="text-muted-foreground text-sm">{emptyMessage}</p>
        ) : null}

        <div className="space-y-3">
          {enrollments.map((enrollment) => (
            <div
              key={enrollment.enrollmentId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white/60 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium">{enrollment.studentName}</p>
                <p className="text-muted-foreground text-xs">
                  Mobile: {enrollment.mobileNo}
                  {enrollment.categoryName
                    ? ` · ${enrollment.categoryName}`
                    : ''}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="font-medium">
                  {paymentDue === 'overdue' ? 'Ended on' : 'Valid till'}{' '}
                  {formatDate(enrollment.endDate)}
                </p>
                <p className="text-muted-foreground text-xs">
                  Last fee paid: {formatAmount(enrollment.totalFee)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {total > 0 ? (
          <div className="mt-4">
            <Button asChild variant="outline" size="sm">
              <Link to="/manage/enrollments" search={{ paymentDue }}>
                View all {total}
              </Link>
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
