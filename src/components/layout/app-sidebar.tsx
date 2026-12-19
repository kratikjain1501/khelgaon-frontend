import { Link, useRouterState } from '@tanstack/react-router';
import { AppLogo } from '@/components/brand/app-logo';
import {
  BookOpen,
  CalendarRange,
  ClipboardList,
  Clock,
  CreditCard,
  Dumbbell,
  GitBranch,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Shield,
  Ticket,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  canManageMasterData,
  canManageRoles,
  canManageUsers,
  canAccessMemberPortal,
  canManageHouseholdFamily,
  canViewAssignedSportEnrollments,
  hasPermission,
  PERMISSIONS,
} from '@/lib/auth/permissions';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  search?: { sportId: undefined };
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const dashboardNavItem: NavItem = {
  to: '/dashboard',
  label: 'Dashboard',
  icon: LayoutDashboard,
};

const profileNavItem: NavItem = {
  to: '/profile',
  label: 'Profile',
  icon: User,
};

const memberPortalFamilyNavItem: NavItem = {
  to: '/my-family',
  label: 'My Family',
  icon: Users,
};

const studentNavItemsBase: NavItem[] = [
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

const operationsNavItems: NavItem[] = [
  { to: '/manage/enrollments', label: 'Enrollments', icon: ClipboardList },
  { to: '/manage/bookings', label: 'Bookings', icon: BookOpen },
  { to: '/manage/users', label: 'Users', icon: Users },
  { to: '/manage/members', label: 'Members & family', icon: Users },
];

const masterDataNavItems: NavItem[] = [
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
  {
    to: '/manage/booking-sub-categories',
    label: 'Booking Sub-Categories',
    icon: Layers,
  },
  { to: '/manage/booking-slots', label: 'Booking Slots', icon: Clock },
  { to: '/manage/booking-fees', label: 'Booking Fees', icon: IndianRupee },
  {
    to: '/manage/workflow-actions',
    label: 'Workflow Actions',
    icon: GitBranch,
  },
];

function buildNavSections(
  user: ReturnType<typeof useAuthStore.getState>['user'],
) {
  const sections: NavSection[] = [];

  if (canAccessMemberPortal(user)) {
    const portalItems = [...studentNavItemsBase];

    if (canManageHouseholdFamily(user)) {
      portalItems.splice(1, 0, memberPortalFamilyNavItem);
    }

    sections.push({ title: 'Member Portal', items: portalItems });
  }

  if (canManageMasterData(user)) {
    sections.push({ title: 'Overview', items: [dashboardNavItem] });
  }

  const operations: NavItem[] = [];

  if (
    hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE) ||
    canViewAssignedSportEnrollments(user)
  ) {
    operations.push(operationsNavItems[0]);
  }

  if (hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE)) {
    operations.push(operationsNavItems[1]);
  }

  if (canManageUsers(user)) {
    operations.push(operationsNavItems[2]);
    operations.push(operationsNavItems[3]);
  }

  if (operations.length > 0) {
    sections.push({ title: 'Operations', items: operations });
  }

  if (canManageRoles(user)) {
    sections.push({ title: 'Master Data', items: masterDataNavItems });
  }

  sections.push({ title: 'Account', items: [profileNavItem] });

  return sections;
}

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAuthStore((state) => state.user);
  const sections = buildNavSections(user);

  return (
    <aside className="sidebar-gradient text-sidebar-foreground flex w-64 shrink-0 flex-col border-r border-sidebar-border shadow-xl">
      <div className="border-sidebar-border flex h-20 items-center border-b px-4 py-3">
        <AppLogo size="sm" imageClassName="max-w-[11rem]" />
      </div>

      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="text-sidebar-foreground/45 mb-2 px-3 text-[11px] font-semibold tracking-wider uppercase">
              {section.title}
            </p>
            <div className="flex flex-col gap-1">
              {section.items.map(({ to, label, icon: Icon, search }) => {
                const isActive = pathname === to;

                return (
                  <Link
                    key={to}
                    to={to}
                    search={search}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                      isActive
                        ? 'bg-sidebar-active text-primary-foreground shadow-md'
                        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground',
                    )}
                  >
                    {isActive ? (
                      <span className="bg-brand-accent absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 rounded-r-full" />
                    ) : null}
                    <Icon
                      className={cn(
                        'size-4 shrink-0',
                        isActive
                          ? 'text-brand-accent'
                          : 'text-sidebar-foreground/60',
                      )}
                    />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {user ? (
        <div className="border-sidebar-border border-t p-4">
          <div className="bg-sidebar-accent/80 rounded-xl px-3 py-3">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-sidebar-foreground/60 truncate text-xs">
              {user.mobileNo ?? user.username}
            </p>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
