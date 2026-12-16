import { useEffect, useRef } from 'react';
import { router } from '@/app/router';
import {
  isPaymentRoutePath,
  resolveSessionIdleMs,
} from '@/lib/auth/session-timeout';
import { toast } from '@/stores/toast.store';
import { useAuthStore } from '@/stores/auth.store';

const ACTIVITY_EVENTS = [
  'mousedown',
  'keydown',
  'scroll',
  'touchstart',
  'click',
] as const;

export function SessionTimeoutMonitor() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const idleMs = resolveSessionIdleMs();

    const clearTimer = () => {
      if (timeoutRef.current != null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const expireSession = () => {
      if (isPaymentRoutePath(window.location.pathname)) {
        schedule();
        return;
      }

      useAuthStore.getState().logout();
      toast.info('Your session ended after a period of inactivity.', 'Session expired');
      void router.navigate({ to: '/login' });
    };

    const schedule = () => {
      clearTimer();
      timeoutRef.current = window.setTimeout(expireSession, idleMs);
    };

    const onActivity = () => {
      schedule();
    };

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, onActivity, { passive: true });
    }

    schedule();

    return () => {
      clearTimer();
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, onActivity);
      }
    };
  }, [isAuthenticated]);

  return null;
}