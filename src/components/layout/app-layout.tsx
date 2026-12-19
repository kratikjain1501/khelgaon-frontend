import { Outlet } from '@tanstack/react-router';
import { AppHeader } from '@/components/layout/app-header';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { uiConfig } from '@/styles/ui-config';

export function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <div className="print:hidden">
        <AppSidebar />
      </div>
      <div className="app-surface flex min-h-screen flex-1 flex-col">
        <div className="print:hidden">
          <AppHeader />
        </div>
        <main className={uiConfig.admin.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
