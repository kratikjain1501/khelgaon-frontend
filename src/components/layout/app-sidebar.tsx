import { useRouterState } from '@tanstack/react-router';
import { buildAppNavSections } from '@/components/layout/app-nav-config';
import { AppNavPanel } from '@/components/layout/app-nav-panel';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAuthStore((state) => state.user);
  const sections = buildAppNavSections(user);

  return (
    <aside
      className={cn(
        'sidebar-gradient text-sidebar-foreground print:hidden',
        'hidden w-64 shrink-0 flex-col border-r border-sidebar-border shadow-xl lg:flex',
      )}
    >
      <AppNavPanel sections={sections} pathname={pathname} user={user} />
    </aside>
  );
}