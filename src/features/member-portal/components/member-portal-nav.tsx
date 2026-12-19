import { Link, useRouterState } from '@tanstack/react-router';
import { BookOpen, ClipboardList, CreditCard, Users, UserPlus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { canManageHouseholdFamily } from '@/lib/auth/permissions';

const baseItems: {
  to: string;
  label: string;
  icon: LucideIcon;
  search?: { sportId: undefined };
  memberOnly?: boolean;
}[] = [
    { to: '/my-enrollments', label: 'Enrollments', icon: ClipboardList },
    { to: '/my-family', label: 'Family', icon: Users, memberOnly: true },
    { to: '/my-bookings', label: 'Bookings', icon: BookOpen },
    { to: '/my-id-cards', label: 'ID Cards', icon: CreditCard },
    {
      to: '/enroll',
      label: 'Enroll',
      icon: UserPlus,
      search: { sportId: undefined },
    },
  ];

export function MemberPortalNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAuthStore((state) => state.user);
  const showFamily = canManageHouseholdFamily(user);
  const items = baseItems.filter((item) => !item.memberOnly || showFamily);

  return (
    <nav
      className="flex flex-wrap gap-2 rounded-2xl border border-neutral-200/80 bg-gradient-to-r from-white via-neutral-50 to-emerald-50/40 p-2 shadow-sm"
      aria-label="Member portal"
    >
      {items.map(({ to, label, icon: Icon, search }) => {
        const active = pathname === to || pathname.startsWith(`${to}/`);

        return (
          <Link
            key={to}
            to={to}
            search={search}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
              active
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                : 'text-neutral-700 hover:bg-white hover:shadow-sm',
            )}
          >
            <Icon className="size-4 shrink-0 opacity-90" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}