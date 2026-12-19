import { Link } from '@tanstack/react-router';
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Clock3,
  Dumbbell,
  IndianRupee,
  RefreshCw,
  Server,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { StatCard } from '@/components/dashboard/stat-card';
import { StatusBreakdown } from '@/components/dashboard/status-breakdown';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useDashboardStats } from '@/features/dashboard/hooks/use-dashboard-stats';
import { ApiError } from '@/lib/api/client';
import { resolveBookingStatusClassName } from '@/lib/booking/booking-status';
import { themeClasses } from '@/lib/theme-classes';
import { useAuthStore } from '@/stores/auth.store';

const quickLinks = [
  {
    to: '/manage/bookings',
    label: 'Review Bookings',
    description: 'Approve, reject, or reschedule',
    icon: BookOpen,
  },
  {
    to: '/manage/enrollments',
    label: 'Manage Enrollments',
    description: 'View and update student records',
    icon: ClipboardList,
  },
  {
    to: '/manage/users',
    label: 'User Directory',
    description: 'Registered members and staff',
    icon: Users,
  },
  {
    to: '/manage/booking-slots',
    label: 'Slot Configuration',
    description: 'Timings and availability',
    icon: Clock3,
  },
] as const;

function formatAmount(amount: string | number | null) {
  if (amount === null || amount === undefined) {
    return '-';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? String(amount)
    : `Rs ${numericAmount.toLocaleString('en-IN')}`;
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 17) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isError, error, refetch, isFetching } =
    useDashboardStats();

  const totals = data?.totals;

  return (
    <div className="dashboard-fade-in space-y-8">
      <section className="from-primary/8 via-card to-card relative overflow-hidden rounded-2xl border bg-gradient-to-r p-4 shadow-sm sm:p-6 lg:p-8">
        <div className="bg-brand-accent/15 absolute -top-10 -right-10 size-40 rounded-full blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-brand-accent text-sm font-semibold tracking-wide uppercase">
              {getGreeting()}, {user?.name?.split(' ')[0] ?? 'Admin'}
            </p>
            <h1 className="text-foreground mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Operations Dashboard
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
              Real-time overview of enrollments, bookings, revenue, and system
              health across Khelgaon.
            </p>
          </div>
          <Button
            onClick={() => void refetch()}
            disabled={isFetching}
            variant="outline"
            className="bg-card/80"
          >
            <RefreshCw
              className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`}
            />
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </section>

      {isLoading ? <DashboardSkeleton /> : null}

      {isError ? (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">
              {error instanceof ApiError
                ? error.message
                : 'Unable to load dashboard statistics.'}
            </p>
          </CardContent>
        </Card>
      ) : null}

      {totals ? (
        <>
          {totals.pendingBookings > 0 ? (
            <div className="alert-banner-warning flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-medium">
                <AlertCircle className="size-4 shrink-0" />
                {totals.pendingBookings} booking
                {totals.pendingBookings === 1 ? '' : 's'} waiting for approval
              </div>
              <Button asChild size="sm" variant="outline">
                <Link to="/manage/bookings">Review now</Link>
              </Button>
            </div>
          ) : null}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Enrollments"
              value={totals.enrollments}
              subtitle={`${totals.activeEnrollments} active · ${totals.inactiveEnrollments} inactive`}
              icon={ClipboardList}
              gradientClass="stat-card-gradient-blue"
            />
            <StatCard
              title="Total Bookings"
              value={totals.bookings}
              subtitle={`${totals.approvedBookings} approved`}
              icon={CalendarCheck}
              gradientClass="stat-card-gradient-teal"
            />
            <StatCard
              title="Pending Approval"
              value={totals.pendingBookings}
              subtitle="Needs admin action"
              icon={Clock3}
              gradientClass="stat-card-gradient-amber"
            />
            <StatCard
              title="Approved Revenue"
              value={formatAmount(totals.approvedRevenue)}
              subtitle="From confirmed bookings"
              icon={IndianRupee}
              gradientClass="stat-card-gradient-indigo"
            />
            <StatCard
              title="Registered Users"
              value={totals.users}
              subtitle="Active accounts"
              icon={Users}
              gradientClass="stat-card-gradient-violet"
            />
            <StatCard
              title="Rejected Bookings"
              value={totals.rejectedBookings}
              subtitle="Declined requests"
              icon={TrendingUp}
              gradientClass="stat-card-gradient-rose"
            />
            <StatCard
              title="Enrollment Sports"
              value={totals.sports}
              icon={Dumbbell}
              gradientClass="stat-card-gradient-slate"
            />
            <StatCard
              title="Booking Sports"
              value={totals.bookingSports}
              icon={Ticket}
              gradientClass="stat-card-gradient-teal"
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-3">
            <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm xl:col-span-2">
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>
                  Latest requests and confirmations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.recentBookings.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No bookings recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full min-w-[640px] text-sm">
                      <thead className="bg-muted/50 border-b">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">Student</th>
                          <th className="px-4 py-3 text-left font-medium">Sport</th>
                          <th className="px-4 py-3 text-left font-medium">Date</th>
                          <th className="px-4 py-3 text-left font-medium">Fee</th>
                          <th className="px-4 py-3 text-left font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentBookings.map((booking) => (
                          <tr
                            key={booking.bookingId}
                            className="hover:bg-muted/30 border-b transition-colors last:border-b-0"
                          >
                            <td className="px-4 py-3">
                              <p className="font-medium">{booking.studentName}</p>
                              <p className="text-muted-foreground text-xs">
                                {booking.mobileNo}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              {booking.sportsName ?? '-'}
                            </td>
                            <td className="px-4 py-3">{booking.bookingDate}</td>
                            <td className="px-4 py-3 font-medium">
                              {formatAmount(booking.totalFee)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={resolveBookingStatusClassName(
                                  booking.statusName,
                                )}
                              >
                                {booking.statusName}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="mt-4">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/manage/bookings">View all bookings</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Booking Status</CardTitle>
                  <CardDescription>Distribution across workflow</CardDescription>
                </CardHeader>
                <CardContent>
                  <StatusBreakdown items={data.bookingStatusBreakdown} />
                </CardContent>
              </Card>

              <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                  <CardDescription>Live service status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="health-ok flex items-center justify-between rounded-xl border px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Server className="text-brand-success size-4" />
                      <span className="text-sm font-medium">API</span>
                    </div>
                    <span className="text-brand-success text-xs font-bold tracking-wide uppercase">
                      {data.system.apiStatus}
                    </span>
                  </div>
                  <div
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                      data.system.database === 'connected' ? 'health-ok' : 'health-error'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Server className="size-4" />
                      <span className="text-sm font-medium">Database</span>
                    </div>
                    <span
                      className={`text-xs font-bold tracking-wide uppercase ${
                        data.system.database === 'connected'
                          ? 'text-brand-success'
                          : 'text-brand-danger'
                      }`}
                    >
                      {data.system.database}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Recent Enrollments</CardTitle>
                <CardDescription>Latest student registrations</CardDescription>
              </CardHeader>
              <CardContent>
                {data.recentEnrollments.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No enrollments recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.recentEnrollments.map((enrollment) => (
                      <div
                        key={enrollment.enrollmentId}
                        className="hover:border-primary/20 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white/60 px-4 py-3 transition-colors"
                      >
                        <div>
                          <p className="font-medium">{enrollment.studentName}</p>
                          <p className="text-muted-foreground text-xs">
                            {enrollment.sportsName ?? 'Sport'} ·{' '}
                            {enrollment.periodName ?? 'Period'} ·{' '}
                            {enrollment.startDate} → {enrollment.endDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {formatAmount(enrollment.totalFee)}
                          </span>
                          <span
                            className={
                              enrollment.isActive === 1
                                ? themeClasses.badge.success
                                : themeClasses.badge.neutral
                            }
                          >
                            {enrollment.isActive === 1 ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/manage/enrollments">View all enrollments</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Frequent admin workflows</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {quickLinks.map(({ to, label, description, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="hover:border-primary/30 hover:bg-primary/5 group flex items-center gap-3 rounded-xl border px-4 py-3 transition-all hover:-translate-y-0.5 hover:shadow-sm"
                  >
                    <div className="bg-primary/10 text-primary group-hover:bg-primary/15 rounded-lg p-2 transition-colors">
                      <Icon className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-muted-foreground text-xs">
                        {description}
                      </p>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </section>
        </>
      ) : null}
    </div>
  );
}
