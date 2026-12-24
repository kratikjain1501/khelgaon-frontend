import { Link } from '@tanstack/react-router';
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  Clock3,
  Dumbbell,
  IndianRupee,
  RefreshCw,
  Server,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  Trophy,
  Images,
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
import { useAdminEnrollments } from '@/features/enrollment-management/hooks/use-admin-enrollments';
import { ApiError } from '@/lib/api/client';
import { resolveBookingStatusClassName } from '@/lib/booking/booking-status';
import { formatDate } from '@/lib/format/date';
import { themeClasses } from '@/lib/theme-classes';
import {
  canManageMembersAndFamily,
  canManageWebsiteContent,
} from '@/lib/auth/permissions';
import { useAuthStore } from '@/stores/auth.store';

const quickLinks = [
  {
    to: '/manage/bookings',
    label: 'Review Bookings',
    description: 'Approve, reject, or reschedule booking requests',
    icon: BookOpen,
  },
  {
    to: '/manage/enrollments',
    label: 'Students & Enrollments',
    description: 'See every student and whose fees are pending',
    icon: ClipboardList,
  },
  {
    to: '/manage/members',
    label: 'Members & Family',
    description: 'Register members and add their family members',
    icon: UserCheck,
  },
  {
    to: '/manage/users',
    label: 'Users & Coaches',
    description: 'Add coaches, assign sports, and manage accounts',
    icon: Users,
  },
  {
    to: '/manage/booking-slots',
    label: 'Booking Slots',
    description: 'Set booking timings and availability',
    icon: Clock3,
  },
] as const;

const websiteQuickLinks = [
  {
    to: '/manage/achievements',
    label: 'Achievements',
    description: 'Add medals and milestones for the public website',
    icon: Trophy,
  },
  {
    to: '/manage/gallery',
    label: 'Gallery',
    description: 'Add campus activities and events with photos',
    icon: Images,
  },
] as const;

function formatAmount(amount: string | number | null) {
  if (amount === null || amount === undefined) {
    return '—';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? String(amount)
    : `Rs ${numericAmount.toLocaleString('en-IN')}`;
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-foreground text-lg font-semibold">{title}</h2>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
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

  const overdueQuery = useAdminEnrollments({ paymentDue: 'overdue', limit: 1 });
  const dueSoonQuery = useAdminEnrollments({ paymentDue: 'due_soon', limit: 1 });

  const totals = data?.totals;
  const overdueTotal = overdueQuery.data?.meta.total ?? 0;
  const visibleQuickLinks = [
    ...quickLinks.filter(
      (link) =>
        link.to !== '/manage/members' || canManageMembersAndFamily(user),
    ),
    ...(canManageWebsiteContent(user) ? websiteQuickLinks : []),
  ];

  return (
    <div className="dashboard-fade-in min-w-0 max-w-full space-y-6 sm:space-y-8">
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
              Students, pending fees, facility bookings, and revenue across all
              sports at Khelgaon.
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

          {overdueTotal > 0 ? (
            <div className="alert-banner-warning flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-medium">
                <AlertCircle className="size-4 shrink-0" />
                {overdueTotal} student{overdueTotal === 1 ? ' has' : 's have'}{' '}
                fees overdue
              </div>
              <Button asChild size="sm" variant="outline">
                <Link
                  to="/manage/enrollments"
                  search={{ paymentDue: 'overdue' }}
                >
                  View overdue fees
                </Link>
              </Button>
            </div>
          ) : null}

          <section className="space-y-3">
            <SectionHeading
              title="Students & Fees"
              description="Sport enrollments and their fee status"
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Enrollments"
                value={totals.enrollments}
                subtitle={`${totals.inactiveEnrollments} inactive`}
                icon={ClipboardList}
                gradientClass="stat-card-gradient-blue"
              />
              <StatCard
                title="Active Students"
                value={totals.activeEnrollments}
                subtitle="Currently enrolled"
                icon={UserCheck}
                gradientClass="stat-card-gradient-teal"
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
            </div>
          </section>

          <section className="space-y-3">
            <SectionHeading
              title="Facility Bookings"
              description="Slot booking requests and their revenue"
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Bookings"
                value={totals.bookings}
                subtitle={`${totals.approvedBookings} approved`}
                icon={CalendarCheck}
                gradientClass="stat-card-gradient-teal"
              />
              <StatCard
                title="Waiting for Approval"
                value={totals.pendingBookings}
                subtitle="Needs your action"
                icon={Clock3}
                gradientClass="stat-card-gradient-amber"
              />
              <StatCard
                title="Rejected Bookings"
                value={totals.rejectedBookings}
                subtitle="Requests that were declined"
                icon={TrendingUp}
                gradientClass="stat-card-gradient-rose"
              />
              <StatCard
                title="Booking Revenue"
                value={formatAmount(totals.approvedRevenue)}
                subtitle="From approved bookings"
                icon={IndianRupee}
                gradientClass="stat-card-gradient-indigo"
              />
            </div>
          </section>

          <section className="space-y-3">
            <SectionHeading
              title="Setup"
              description="Accounts and sports configured in the system"
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                title="Registered Users"
                value={totals.users}
                subtitle="Active accounts"
                icon={Users}
                gradientClass="stat-card-gradient-violet"
              />
              <StatCard
                title="Sports for Enrollment"
                value={totals.sports}
                subtitle="Coaching sports"
                icon={Dumbbell}
                gradientClass="stat-card-gradient-slate"
              />
              <StatCard
                title="Sports for Booking"
                value={totals.bookingSports}
                subtitle="Facilities that can be booked"
                icon={Ticket}
                gradientClass="stat-card-gradient-teal"
              />
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card className="border-border/70 bg-card/90 shadow-md backdrop-blur-sm xl:col-span-2">
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>
                  The latest facility booking requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.recentBookings.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No bookings recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full min-w-[min(100%,36rem)] text-sm sm:min-w-[640px]">
                      <thead className="bg-muted/50 border-b">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">Name</th>
                          <th className="px-4 py-3 text-left font-medium">Sport</th>
                          <th className="px-4 py-3 text-left font-medium">Booking Date</th>
                          <th className="px-4 py-3 text-left font-medium">Amount</th>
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
                              {booking.sportsName ?? '—'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {formatDate(booking.bookingDate)}
                            </td>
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
                  <CardDescription>
                    How many bookings are pending, approved, or rejected
                  </CardDescription>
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
                <CardDescription>
                  The latest students enrolled in a sport
                </CardDescription>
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
                            {enrollment.periodName ?? 'Period'}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            Valid from {formatDate(enrollment.startDate)} to{' '}
                            {formatDate(enrollment.endDate)}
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
                <CardDescription>Shortcuts to everyday admin tasks</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {visibleQuickLinks.map(({ to, label, description, icon: Icon }) => (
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
