import { useCallback, useState } from 'react';
import { Outlet } from '@tanstack/react-router';
import { AppHeader } from '@/components/layout/app-header';
import { AppMobileNav } from '@/components/layout/app-mobile-nav';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { uiConfig } from '@/styles/ui-config';

export function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <AppMobileNav open={mobileNavOpen} onClose={closeMobileNav} />
      <div className="app-surface flex min-h-screen min-w-0 flex-1 flex-col">
        <div className="print:hidden">
          <AppHeader onOpenMobileNav={() => setMobileNavOpen(true)} />
        </div>
        <main className={uiConfig.admin.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}