import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { ThemeProvider } from 'next-themes';
import { useEffect } from 'react';
import { router } from '@/app/router';
import { SessionTimeoutMonitor } from '@/app/session-timeout';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Toaster } from '@/components/ui/toaster';
import { getCurrentUser } from '@/lib/api/auth';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/stores/auth.store';

function AuthSessionBootstrap() {
  useEffect(() => {
    const path = window.location.pathname;
    if (
      path.startsWith('/payment/return') ||
      path.startsWith('/payment/checkout')
    ) {
      return;
    }

    const token = localStorage.getItem('khelgaon_token');
    const auth = useAuthStore.getState();

    if (!token) {
      return;
    }

    if (auth.user && !auth.isAuthenticated) {
      useAuthStore.setState({ isAuthenticated: true });
    }

    if (!useAuthStore.getState().isAuthenticated) {
      return;
    }

    const { setUser } = useAuthStore.getState();

    void getCurrentUser()
      .then((user) => {
        setUser(user);
      })
      .catch(() => {
        // Stale token; UnauthorizedListener handles 401 from other calls.
      });
  }, []);

  return null;
}

function UnauthorizedListener() {
  useEffect(() => {
    const handleUnauthorized = () => {
      const path = window.location.pathname;
      const onPaymentFlow =
        path.startsWith('/payment/return') ||
        path.startsWith('/payment/checkout');

      useAuthStore.getState().logout();

      if (onPaymentFlow) {
        return;
      }

      void router.navigate({ to: '/login' });
    };

    window.addEventListener('khelgaon:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('khelgaon:unauthorized', handleUnauthorized);
    };
  }, []);

  return null;
}

export function AppProviders() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <AuthSessionBootstrap />
        <UnauthorizedListener />
        <SessionTimeoutMonitor />
        <RouterProvider router={router} />
        <Toaster />
        <ConfirmDialog />
        <ReactQueryDevtools initialIsOpen={false} />
        <TanStackRouterDevtools router={router} position="bottom-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
