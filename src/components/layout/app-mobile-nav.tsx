import { useRouterState } from '@tanstack/react-router';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { buildAppNavSections } from '@/components/layout/app-nav-config';
import { AppNavPanel } from '@/components/layout/app-nav-panel';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';

type AppMobileNavProps = {
  open: boolean;
  onClose: () => void;
};

export function AppMobileNav({ open, onClose }: AppMobileNavProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAuthStore((state) => state.user);
  const sections = buildAppNavSections(user);

  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) {
      return;
    }

    previousPathname.current = pathname;
    onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
  <>
      <button
        type="button"
        className="bg-foreground/40 fixed inset-0 z-40 lg:hidden"
        aria-label="Close navigation menu"
        onClick={onClose}
      />
      <aside
        className={cn(
          'sidebar-gradient text-sidebar-foreground fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,18rem)] flex-col border-r border-sidebar-border shadow-2xl lg:hidden',
          'animate-in slide-in-from-left duration-200',
        )}
      >
        <button
          type="button"
          className="text-sidebar-foreground/80 hover:bg-sidebar-accent absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
        <AppNavPanel
          sections={sections}
          pathname={pathname}
          user={user}
          onNavigate={onClose}
        />
      </aside>
    </>
  );
}