import { Link, useRouterState } from '@tanstack/react-router';
import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppLogo } from '@/components/brand/app-logo';
import { PageInner } from '@/components/layout/page-container';
import { pageContainerClasses } from '@/styles/ui-config';
import { Button } from '@/components/ui/button';
import { CONTACT_INFO, MAIN_NAV } from '@/features/public/data/navigation';
import { uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

export function PublicSiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b bg-card/90 backdrop-blur-md transition-all duration-300',
        scrolled
          ? 'border-border shadow-[0_8px_30px_-6px_rgba(15,23,42,0.15)]'
          : 'border-transparent shadow-none',
      )}
    >
      <PageInner
        width="wide"
        className={cn(
          'flex items-center gap-3 lg:gap-5',
          uiConfig.header.shell,
        )}
      >
        <AppLogo
          size="md"
          imageClassName="max-w-[11rem] sm:max-w-[13rem] lg:max-w-[14rem]"
        />

        <nav
          className="hidden min-w-0 flex-1 lg:block"
          aria-label="Main navigation"
        >
          <ul className="scrollbar-none flex items-center justify-center gap-1 overflow-x-auto px-1">
            {MAIN_NAV.map((item) => {
              const isActive =
                item.to === '/'
                  ? pathname === '/'
                  : pathname === item.to || pathname.startsWith(`${item.to}/`);

              return (
                <li key={item.to} className="shrink-0">
                  <Link
                    to={item.to}
                    className={cn(
                      'relative block rounded-lg px-2.5 py-2 text-[10px] font-semibold tracking-wide uppercase transition-colors xl:px-3 xl:text-[11px]',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={`tel:${CONTACT_INFO.phone}`}
            className="text-primary hidden items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm font-semibold transition hover:border-primary/30 hover:bg-primary/5 md:inline-flex"
          >
            <Phone className="size-4 shrink-0" />
            <span>{CONTACT_INFO.phone}</span>
          </a>

          <Button
            asChild
            size="sm"
            className="hidden font-semibold sm:inline-flex"
          >
            <Link to="/login">Login</Link>
          </Button>

          <button
            type="button"
            className="text-foreground inline-flex size-10 items-center justify-center rounded-lg border border-border transition hover:bg-muted lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </PageInner>

      {mobileOpen ? (
        <div className="border-t border-border bg-card lg:hidden">
          <nav
            className={cn(
              pageContainerClasses('wide'),
              uiConfig.header.mobileNav,
            )}
            aria-label="Mobile navigation"
          >
            <ul className="grid gap-1 sm:grid-cols-2">
              {MAIN_NAV.map((item) => {
                const isActive =
                  item.to === '/'
                    ? pathname === '/'
                    : pathname === item.to ||
                      pathname.startsWith(`${item.to}/`);

                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block rounded-lg px-3 py-2.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-primary/10 font-semibold text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
              <a
                href={`tel:${CONTACT_INFO.phone}`}
                className="text-primary flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-muted"
              >
                <Phone className="size-4" />
                {CONTACT_INFO.phone}
              </a>
              <Button asChild className="w-full font-semibold sm:w-auto">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
