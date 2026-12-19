import { Link } from '@tanstack/react-router';
import { AppLogo } from '@/components/brand/app-logo';
import type { AppNavSection } from '@/components/layout/app-nav-config';
import { cn } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth/permissions';

type AppNavPanelProps = {
  sections: AppNavSection[];
  pathname: string;
  user: AuthUser | null;
  onNavigate?: () => void;
  className?: string;
};

export function AppNavPanel({
  sections,
  pathname,
  user,
  onNavigate,
  className,
}: AppNavPanelProps) {
  return (
    <div className={cn('flex h-full flex-col', className)}>
      <div className="border-sidebar-border flex h-16 shrink-0 items-center border-b px-4 lg:h-20">
        <AppLogo size="sm" imageClassName="max-w-[10rem] sm:max-w-[11rem]" />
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
                    onClick={onNavigate}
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
        <div className="border-sidebar-border shrink-0 border-t p-4">
          <div className="bg-sidebar-accent/80 rounded-xl px-3 py-3">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-sidebar-foreground/60 truncate text-xs">
              {user.mobileNo ?? user.username}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}