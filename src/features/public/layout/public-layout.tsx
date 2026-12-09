import { Outlet } from '@tanstack/react-router';
import { PublicFooter } from '@/features/public/layout/public-footer';
import { PublicSiteHeader } from '@/features/public/layout/public-site-header';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased">
      <PublicSiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
