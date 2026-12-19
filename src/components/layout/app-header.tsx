import { useNavigate } from '@tanstack/react-router';
import { Bell, LogOut } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { logoutSession } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/auth.store';

export function AppHeader() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    void logoutSession().catch(() => undefined);
    void navigate({ to: '/login' });
  };

  return (
    <header className="border-border/70 bg-card/80 supports-[backdrop-filter]:bg-card/70 sticky top-0 z-20 flex h-16 items-center justify-between border-b px-6 shadow-sm backdrop-blur-md">
      <div>
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          Welcome back
        </p>
        <p className="text-foreground text-sm font-semibold">
          {user?.name ?? 'Administrator'}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-primary"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
        </Button>
        <ThemeToggle />
        <Separator orientation="vertical" className="mx-1 h-6" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative size-9 rounded-full p-0"
            >
              <Avatar className="ring-primary/20 ring-2">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {initials ?? 'KG'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
