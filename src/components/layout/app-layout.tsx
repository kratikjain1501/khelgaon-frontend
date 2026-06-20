import { Outlet } from '@tanstack/react-router';
import { AppHeader } from '@/components/layout/app-header';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { uiConfig } from '@/styles/ui-config';

export function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="app-surface flex min-h-screen flex-1 flex-col">
        <AppHeader />
        <main className={uiConfig.admin.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
