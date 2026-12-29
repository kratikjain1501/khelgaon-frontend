import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { AppLayout } from '@/components/layout/app-layout';
import { LoginPage } from '@/features/auth/pages/login-page';
import { AdminLoginPage } from '@/features/auth/pages/admin-login-page';
import { MyEnrollmentsPage } from '@/features/enrollments/pages/my-enrollments-page';
import { RenewEnrollmentPage } from '@/features/enrollments/pages/renew-enrollment-page';
import { EnrollmentsManagementPage } from '@/features/enrollment-management/pages/enrollments-management-page';
import { UsersManagementPage } from '@/features/user-management/pages/users-management-page';
import { TransactionsManagementPage } from '@/features/transaction-management/pages/transactions-management-page';
import { PaymentRecoveryPage } from '@/features/payment-recovery/pages/payment-recovery-page';
import { CoachDashboardPage } from '@/features/dashboard/pages/coach-dashboard-page';
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page';
import { RolesPage } from '@/features/roles/pages/roles-page';
import { SportsManagementPage } from '@/features/sports-management/pages/sports-management-page';
import { SportsSubCategoryManagementPage } from '@/features/sports-sub-category-management/pages/sports-sub-category-management-page';
import { SlotManagementPage } from '@/features/slot-management/pages/slot-management-page';
import { FeePeriodManagementPage } from '@/features/fee-period-management/pages/fee-period-management-page';
import { FeesManagementPage } from '@/features/fees-management/pages/fees-management-page';
import { ProfilePage } from '@/features/users/pages/profile-page';
import { AboutPage } from '@/features/public/pages/about-page';
import { AchievementDetailPage } from '@/features/public/pages/achievement-detail-page';
import { AchievementsPage } from '@/features/public/pages/achievements-page';
import { GalleryDetailPage } from '@/features/public/pages/gallery-detail-page';
import { ContactPage } from '@/features/public/pages/contact-page';
import { EnrollmentPage } from '@/features/public/pages/enrollment-page';
import { FeeStructurePage } from '@/features/public/pages/fee-structure-page';
import { SlotAvailabilityPage } from '@/features/public/pages/slot-availability-page';
import { GalleryPage } from '@/features/public/pages/gallery-page';
import { HomePage } from '@/features/public/pages/home-page';
import { SportsPage } from '@/features/public/pages/sports-page';
import { BookingPage } from '@/features/booking/public/pages/booking-page';
import { PaymentCheckoutPage } from '@/features/public/pages/payment-checkout-page';
import { PaymentReturnPage } from '@/features/public/pages/payment-return-page';
import { MyBookingsPage } from '@/features/booking/public/pages/my-bookings-page';
import { MyIdCardsPage } from '@/features/id-cards/pages/my-id-cards-page';
import { IdCardVerifyRoutePage } from '@/features/id-cards/pages/id-card-verify-route-page';
import { PublicUserProfileRoutePage } from '@/features/public/pages/public-user-profile-route-page';
import { MyFamilyPage } from '@/features/members/pages/my-family-page';
import { MembersManagementPage } from '@/features/members/pages/members-management-page';
import { BookingSportsManagementPage } from '@/features/booking/management/booking-sports/pages/booking-sports-management-page';
import { BookingSubCategoriesManagementPage } from '@/features/booking/management/booking-sub-categories/pages/booking-sub-categories-management-page';
import { BookingSlotsManagementPage } from '@/features/booking/management/booking-slots/pages/booking-slots-management-page';
import { BookingFeesManagementPage } from '@/features/booking/management/booking-fees/pages/booking-fees-management-page';
import { BookingsManagementPage } from '@/features/booking/management/bookings-list/pages/bookings-management-page';
import { WorkflowActionsPage } from '@/features/workflow-actions/pages/workflow-actions-page';
import {
  AchievementsManagementPage,
  GalleryManagementPage,
} from '@/features/site-content-management/pages/site-content-management-page';
import { PublicLayout } from '@/features/public/layout/public-layout';
import { parseBookingsRouteSearch } from '@/lib/navigation/booking-route-search';
import {
  canManageMasterData,
  canManageWebsiteContent,
  canManageMembersAndFamily,
  canManageRoles,
  canManageUsers,
  canAccessMemberPortal,
  canViewAssignedSportEnrollments,
  canViewDashboard,
  getPostLoginRoute,
  hasPermission,
  isSuperAdmin,
  canViewHouseholdFamily,
  canAccessMyBookings,
  PERMISSIONS,
} from '@/lib/auth/permissions';
import type { EnrollmentPaymentDueFilter } from '@/lib/api/enrollment';
import { useAuthStore } from '@/stores/auth.store';

function legacyPublicBookingsSearchFromLocation(location: {
  search: unknown;
  searchStr?: string;
}) {
  if (
    typeof location.search === 'object' &&
    location.search !== null &&
    Object.keys(location.search as object).length > 0
  ) {
    return location.search as Record<string, unknown>;
  }

  const searchStr = location.searchStr ?? '';
  if (!searchStr) {
    return {};
  }

  const params = new URLSearchParams(
    searchStr.startsWith('?') ? searchStr.slice(1) : searchStr,
  );
  const raw: Record<string, unknown> = {};

  for (const [key, value] of params.entries()) {
    raw[key] = value;
  }

  return raw;
}

function redirectLegacyPublicBookingsPath(location: {
  pathname: string;
  search: unknown;
  searchStr?: string;
}) {
  const pathname =
    location.pathname.length > 1
      ? location.pathname.replace(/\/$/, '')
      : location.pathname;

  if (pathname !== '/public/bookings') {
    return;
  }

  throw redirect({
    to: '/bookings',
    search: parseBookingsRouteSearch(
      legacyPublicBookingsSearchFromLocation(location),
    ),
    replace: true,
  });
}

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  beforeLoad: ({ location }) => {
    redirectLegacyPublicBookingsPath(location);
  },
});

const publicLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public',
  component: PublicLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/',
  component: HomePage,
});

const sportsRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/sports',
  component: SportsPage,
});

const feeStructureRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/fee-structure',
  component: FeeStructurePage,
});

const slotAvailabilityRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/slot-availability',
  component: SlotAvailabilityPage,
});

const enrollRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/enroll',
  validateSearch: (search: Record<string, unknown>) => ({
    sportId:
      typeof search.sportId === 'string' || typeof search.sportId === 'number'
        ? Number(search.sportId) || undefined
        : undefined,
  }),
  component: EnrollmentPage,
});

const bookingsRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/bookings',
  validateSearch: parseBookingsRouteSearch,
  component: BookingPage,
});

const paymentCheckoutRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/payment/checkout',
  validateSearch: (search: Record<string, unknown>) => ({
    orderId: typeof search.orderId === 'string' ? search.orderId : undefined,
  }),
  component: PaymentCheckoutPage,
});

const paymentReturnRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/payment/return',
  validateSearch: (search: Record<string, unknown>) => ({
    orderId: typeof search.orderId === 'string' ? search.orderId : undefined,
    order_id: typeof search.order_id === 'string' ? search.order_id : undefined,
    mobileNo: typeof search.mobileNo === 'string' ? search.mobileNo : undefined,
  }),
  component: PaymentReturnPage,
});

const paymentResultRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/payment/result/$orderId',
  validateSearch: (search: Record<string, unknown>) => ({
    mobileNo: typeof search.mobileNo === 'string' ? search.mobileNo : undefined,
  }),
  component: PaymentReturnPage,
});

const idCardVerifyRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/card/verify/$userId',
  validateSearch: (search: Record<string, unknown>) => ({
    role: typeof search.role === 'string' ? search.role : '',
  }),
  component: IdCardVerifyRoutePage,
});

const publicUserProfileRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/user/$publicProfileId',
  validateSearch: (search: Record<string, unknown>) => ({
    role: typeof search.role === 'string' ? search.role : '',
  }),
  component: PublicUserProfileRoutePage,
});

const galleryRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/gallery',
  component: GalleryPage,
});

const galleryDetailRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/gallery/$contentId',
  component: GalleryDetailPage,
});

const achievementsRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/achievements',
  component: AchievementsPage,
});

const achievementDetailRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/achievements/$contentId',
  component: AchievementDetailPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/about',
  component: AboutPage,
});

const contactRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/contact',
  component: ContactPage,
});

function redirectAuthenticatedUserAwayFromLogin() {
  const { isAuthenticated, user } = useAuthStore.getState();

  if (!isAuthenticated || !user) {
    return;
  }

  throw redirect({ to: getPostLoginRoute(user) });
}

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: redirectAuthenticatedUserAwayFromLogin,
  component: LoginPage,
});

const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/login',
  beforeLoad: redirectAuthenticatedUserAwayFromLogin,
  component: AdminLoginPage,
});

const studentLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/student/login',
  beforeLoad: () => {
    throw redirect({ to: '/login' });
  },
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState();

    if (!isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
  component: AppLayout,
});

function DashboardRoutePage() {
  const user = useAuthStore((state) => state.user);

  return canManageMasterData(user) ? <DashboardPage /> : <CoachDashboardPage />;
}

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/dashboard',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canViewDashboard(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: DashboardRoutePage,
});

const myEnrollmentsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/my-enrollments',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canAccessMemberPortal(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: MyEnrollmentsPage,
});

const renewEnrollmentRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/renew/$enrollmentId',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canAccessMemberPortal(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: RenewEnrollmentPage,
});

const myBookingsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/my-bookings',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canAccessMyBookings(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: MyBookingsPage,
});

const myFamilyRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/my-family',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!user || !canViewHouseholdFamily(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: MyFamilyPage,
});

const myIdCardsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/my-id-cards',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canAccessMemberPortal(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: MyIdCardsPage,
});

const profileRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/profile',
  component: ProfilePage,
});

const rolesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/roles',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageRoles(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: RolesPage,
});

const manageEnrollmentsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/enrollments',
  validateSearch: (
    search: Record<string, unknown>,
  ): { paymentDue?: EnrollmentPaymentDueFilter } =>
    search.paymentDue === 'overdue' || search.paymentDue === 'due_soon'
      ? { paymentDue: search.paymentDue }
      : {},
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (
      !hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE) &&
      !canViewAssignedSportEnrollments(user)
    ) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: EnrollmentsManagementPage,
});

const manageTransactionsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/transactions',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!hasPermission(user, PERMISSIONS.PAYMENTS_MANAGE)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: TransactionsManagementPage,
});

const managePaymentRecoveryRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/payment-recovery',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!isSuperAdmin(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: PaymentRecoveryPage,
});

const manageUsersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/users',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageUsers(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: UsersManagementPage,
});

const manageMembersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/members',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMembersAndFamily(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: MembersManagementPage,
});

const manageSportsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/sports',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: SportsManagementPage,
});

const manageSportsSubCategoriesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/sports-sub-categories',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: SportsSubCategoryManagementPage,
});

const manageSlotsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/slots',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: SlotManagementPage,
});

const manageFeePeriodsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/fee-periods',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: FeePeriodManagementPage,
});

const manageFeesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/fees',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: FeesManagementPage,
});

const manageBookingSportsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/booking-sports',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: BookingSportsManagementPage,
});

const manageBookingSubCategoriesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/booking-sub-categories',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: BookingSubCategoriesManagementPage,
});

const manageBookingSlotsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/booking-slots',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: BookingSlotsManagementPage,
});

const manageBookingFeesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/booking-fees',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: BookingFeesManagementPage,
});

const manageWorkflowActionsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/workflow-actions',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageMasterData(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: WorkflowActionsPage,
});

const manageAchievementsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/achievements',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageWebsiteContent(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: AchievementsManagementPage,
});

const manageGalleryRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/gallery',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!canManageWebsiteContent(user)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: GalleryManagementPage,
});

const manageBookingsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/manage/bookings',
  beforeLoad: () => {
    const { user } = useAuthStore.getState();

    if (!hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE)) {
      throw redirect({ to: getPostLoginRoute(user!) });
    }
  },
  component: BookingsManagementPage,
});

const routeTree = rootRoute.addChildren([
  publicLayoutRoute.addChildren([
    homeRoute,
    sportsRoute,
    feeStructureRoute,
    slotAvailabilityRoute,
    enrollRoute,
    bookingsRoute,
    paymentCheckoutRoute,
    paymentReturnRoute,
    paymentResultRoute,
    idCardVerifyRoute,
    publicUserProfileRoute,
    galleryRoute,
    galleryDetailRoute,
    achievementsRoute,
    achievementDetailRoute,
    aboutRoute,
    contactRoute,
  ]),
  loginRoute,
  adminLoginRoute,
  studentLoginRoute,
  authenticatedRoute.addChildren([
    dashboardRoute,
    myEnrollmentsRoute,
    renewEnrollmentRoute,
    myBookingsRoute,
    myFamilyRoute,
    myIdCardsRoute,
    profileRoute,
    manageEnrollmentsRoute,
    manageTransactionsRoute,
    managePaymentRecoveryRoute,
    manageUsersRoute,
    manageMembersRoute,
    rolesRoute,
    manageSportsRoute,
    manageSportsSubCategoriesRoute,
    manageSlotsRoute,
    manageFeePeriodsRoute,
    manageFeesRoute,
    manageBookingSportsRoute,
    manageBookingSubCategoriesRoute,
    manageBookingSlotsRoute,
    manageBookingFeesRoute,
    manageWorkflowActionsRoute,
    manageAchievementsRoute,
    manageGalleryRoute,
    manageBookingsRoute,
  ]),
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
