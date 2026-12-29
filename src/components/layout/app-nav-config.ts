import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  CalendarRange,
  ClipboardList,
  Clock,
  CreditCard,
  RefreshCw,
  Dumbbell,
  GitBranch,
  Images,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Shield,
  Ticket,
  Trophy,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  canManageWebsiteContent,
  canManageMembersAndFamily,
  canManageRoles,
  canManageUsers,
  canAccessMemberPortal,
  canViewHouseholdFamily,
  canViewAssignedSportEnrollments,
  canViewDashboard,
  canAccessMyBookings,
  isExternalBookingOnly,
  isSuperAdmin,
  hasPermission,
  PERMISSIONS,
} from '@/lib/auth/permissions';
import type { AuthUser } from '@/lib/auth/permissions';

export type AppNavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  search?: { sportId: undefined };
};

export type AppNavSection = {
  title: string;
  items: AppNavItem[];
};

const dashboardNavItem: AppNavItem = {
  to: '/dashboard',
  label: 'Dashboard',
  icon: LayoutDashboard,
};

const profileNavItem: AppNavItem = {
  to: '/profile',
  label: 'Profile',
  icon: User,
};

const memberPortalFamilyNavItem: AppNavItem = {
  to: '/my-family',
  label: 'My Family',
  icon: Users,
};

const studentNavItemsBase: AppNavItem[] = [
  { to: '/my-enrollments', label: 'My Enrollments', icon: ClipboardList },
  { to: '/my-id-cards', label: 'My ID Cards', icon: CreditCard },
  { to: '/my-bookings', label: 'My Bookings', icon: BookOpen },
  {
    to: '/enroll',
    label: 'New Enrollment',
    icon: UserPlus,
    search: { sportId: undefined },
  },
];

const operationsNavItems: AppNavItem[] = [
  { to: '/manage/enrollments', label: 'Enrollments', icon: ClipboardList },
  { to: '/manage/bookings', label: 'Bookings', icon: BookOpen },
  { to: '/manage/transactions', label: 'Transactions', icon: CreditCard },
  { to: '/manage/users', label: 'Users', icon: Users },
  { to: '/manage/members', label: 'Members & Family', icon: Users },
];

const websiteNavItems: AppNavItem[] = [
  { to: '/manage/achievements', label: 'Achievements', icon: Trophy },
  { to: '/manage/gallery', label: 'Gallery', icon: Images },
];

const masterDataNavItems: AppNavItem[] = [
  { to: '/roles', label: 'Roles', icon: Shield },
  { to: '/manage/sports', label: 'Sports', icon: Dumbbell },
  {
    to: '/manage/sports-sub-categories',
    label: 'Sub-Categories',
    icon: Layers,
  },
  { to: '/manage/slots', label: 'Slots', icon: Clock },
  { to: '/manage/fee-periods', label: 'Fee Periods', icon: CalendarRange },
  { to: '/manage/fees', label: 'Fees', icon: IndianRupee },
  { to: '/manage/booking-sports', label: 'Booking Sports', icon: Ticket },
  { to: '/manage/booking-slots', label: 'Booking Slots', icon: Clock },
  {
    to: '/manage/workflow-actions',
    label: 'Workflow Actions',
    icon: GitBranch,
  },
];

const bookingOnlyNavItems: AppNavItem[] = [
  { to: '/my-bookings', label: 'My Bookings', icon: BookOpen },
];

export function buildAppNavSections(user: AuthUser | null) {
  const sections: AppNavSection[] = [];

  if (isExternalBookingOnly(user)) {
    sections.push({ title: 'Slot booking', items: bookingOnlyNavItems });
  } else if (canAccessMemberPortal(user)) {
    const portalItems = [...studentNavItemsBase];

    if (canViewHouseholdFamily(user)) {
      portalItems.splice(1, 0, memberPortalFamilyNavItem);
    }

    sections.push({ title: 'Member Portal', items: portalItems });
  } else if (canAccessMyBookings(user)) {
    sections.push({ title: 'Bookings', items: bookingOnlyNavItems });
  }

  if (canViewDashboard(user)) {
    sections.push({ title: 'Overview', items: [dashboardNavItem] });
  }

  const operations: AppNavItem[] = [];

  if (
    hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE) ||
    canViewAssignedSportEnrollments(user)
  ) {
    operations.push(operationsNavItems[0]);
  }

  if (hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE)) {
    operations.push(operationsNavItems[1]);
  }

  if (hasPermission(user, PERMISSIONS.PAYMENTS_MANAGE)) {
    operations.push(operationsNavItems[2]);
  }

  if (isSuperAdmin(user)) {
    operations.push({
      to: '/manage/payment-recovery',
      label: 'Payment recovery',
      icon: RefreshCw,
    });
  }

  if (canManageUsers(user)) {
    operations.push(operationsNavItems[3]);
  }

  if (canManageMembersAndFamily(user)) {
    operations.push(operationsNavItems[4]);
  }

  if (operations.length > 0) {
    sections.push({ title: 'Operations', items: operations });
  }

  if (canManageWebsiteContent(user)) {
    sections.push({ title: 'Website', items: websiteNavItems });
  }

  if (canManageRoles(user)) {
    sections.push({ title: 'Master Data', items: masterDataNavItems });
  }

  sections.push({ title: 'Account', items: [profileNavItem] });

  return sections;
}
