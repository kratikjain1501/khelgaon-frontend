import { Link, useNavigate } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  getAccountPortalLabel,
  getPostLoginRoute,
} from '@/lib/auth/permissions';
import { logoutSession } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';

type PublicHeaderAuthProps = {
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
};

export function PublicHeaderAuth({
  className,
  linkClassName,
  onNavigate,
}: PublicHeaderAuthProps) {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    void logoutSession().catch(() => undefined);
    onNavigate?.();
    void navigate({ to: '/' });
  };

  if (!isAuthenticated || !user) {
    return (
      <Button
        asChild
        size="sm"
        variant="outline"
        className={cn(
          'h-9 rounded-full border-primary/30 font-bold',
          className,
          linkClassName,
        )}
      >
        <Link to="/login" onClick={onNavigate}>
          Login
        </Link>
      </Button>
    );
  }

  const accountTo = getPostLoginRoute(user);
  const accountLabel = getAccountPortalLabel(user);

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Button
        asChild
        variant="outline"
        size="sm"
        className={cn('h-9 rounded-full font-semibold', linkClassName)}
      >
        <Link to={accountTo} onClick={onNavigate}>
          {accountLabel}
        </Link>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          'h-9 gap-1.5 rounded-full font-semibold',
          linkClassName,
        )}
        onClick={handleLogout}
      >
        <LogOut className="size-3.5 shrink-0" aria-hidden />
        Log out
      </Button>
    </div>
  );
}