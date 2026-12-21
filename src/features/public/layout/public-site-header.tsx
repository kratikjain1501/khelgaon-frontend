import { Link, useRouterState } from '@tanstack/react-router';
import { CalendarCheck, ClipboardList, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppLogo } from '@/components/brand/app-logo';
import { PageInner } from '@/components/layout/page-container';
import { pageContainerClasses } from '@/styles/ui-config';
import { PublicHeaderAuth } from '@/features/public/components/public-header-auth';
import { CONTACT_INFO, MAIN_NAV } from '@/features/public/data/navigation';
import { cn } from '@/lib/utils';

const NO_SPORT_SEARCH = { sportId: undefined } as const;

function navIsActive(pathname: string, to: string) {
  if (to === '/') {
    return pathname === '/';
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

function PublicNavLink({
  item,
  pathname,
  onClick,
}: {
  item: (typeof MAIN_NAV)[number];
  pathname: string;
  onClick?: () => void;
}) {
  const isActive = navIsActive(pathname, item.to);

  return (
    <Link
      to={item.to}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center rounded-full px-3.5 py-2 text-[11px] font-bold tracking-wide uppercase transition-all xl:text-xs',
        isActive
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'text-muted-foreground hover:bg-card hover:text-foreground',
      )}
    >
      <span className="xl:hidden">{item.shortLabel}</span>
      <span className="hidden xl:inline">{item.label}</span>
    </Link>
  );
}

export function PublicSiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'public-header-shell sticky top-0 z-50 border-b transition-all duration-300',
        scrolled
          ? 'border-border bg-card/95 shadow-[0_8px_32px_-10px_rgba(15,23,42,0.15)] backdrop-blur-md'
          : 'border-border/60 bg-card/90 backdrop-blur-sm',
      )}
    >
      <PageInner width="wide" className="flex h-14 items-center justify-between gap-4 sm:h-[3.75rem]">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <AppLogo
            size="nav"
            showLink={false}
            imageClassName="max-w-[7rem] sm:max-w-[7.75rem]"
          />
          <span className="bg-border hidden h-8 w-px shrink-0 md:block" aria-hidden />
          <div className="hidden min-w-0 md:block">
            <p className="text-foreground truncate text-sm leading-none font-bold">
              MPKG Udaipur
            </p>
            <p className="text-muted-foreground mt-0.5 text-[11px] font-semibold tracking-wide uppercase">
              Sports campus
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/enroll"
            search={NO_SPORT_SEARCH}
            className="text-primary hidden h-9 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 text-xs font-bold transition hover:bg-primary/10 md:inline-flex"
          >
            <ClipboardList className="size-3.5" />
            Enroll
          </Link>

          <Link
            to="/bookings"
            search={NO_SPORT_SEARCH}
            className="bg-primary text-primary-foreground hidden h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold shadow-sm transition hover:brightness-110 md:inline-flex"
          >
            <CalendarCheck className="size-3.5" />
            Book a slot
          </Link>

          <a
            href={`tel:${CONTACT_INFO.phone}`}
            className="text-primary hidden h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold transition hover:border-primary/40 hover:bg-primary/5 lg:inline-flex xl:px-4 xl:text-sm"
          >
            <Phone className="size-3.5 shrink-0" />
            <span className="hidden xl:inline">{CONTACT_INFO.phone}</span>
            <span className="xl:hidden">Call</span>
          </a>

          <PublicHeaderAuth className="hidden items-center sm:flex" />

          <button
            type="button"
            className="text-foreground inline-flex size-9 items-center justify-center rounded-full border border-border bg-background transition hover:bg-muted lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </PageInner>

      <nav
        className="border-border/80 hidden border-t bg-muted/30 lg:block"
        aria-label="Main navigation"
      >
        <PageInner width="wide" className="flex min-h-[3rem] items-center py-2">
          <ul className="flex w-full flex-wrap items-center justify-center gap-1.5 xl:gap-2">
            {MAIN_NAV.map((item) => (
              <li key={item.to}>
                <PublicNavLink item={item} pathname={pathname} />
              </li>
            ))}
          </ul>
        </PageInner>
      </nav>

      {mobileOpen ? (
        <div className="border-t border-border bg-card lg:hidden">
          <nav
            className={cn(pageContainerClasses('wide'), 'space-y-5 py-5')}
            aria-label="Mobile navigation"
          >
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/enroll"
                search={NO_SPORT_SEARCH}
                className="text-primary flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-primary/25 bg-primary/5 text-sm font-bold"
                onClick={() => setMobileOpen(false)}
              >
                <ClipboardList className="size-4" />
                Enroll
              </Link>
              <Link
                to="/bookings"
                search={NO_SPORT_SEARCH}
                className="bg-primary text-primary-foreground flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold"
                onClick={() => setMobileOpen(false)}
              >
                <CalendarCheck className="size-4" />
                Book a slot
              </Link>
            </div>

            <ul className="grid grid-cols-2 gap-2">
              {MAIN_NAV.map((item) => {
                const isActive = navIsActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex min-h-11 items-center justify-center rounded-xl px-2 text-center text-sm font-semibold transition',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <a
                href={`tel:${CONTACT_INFO.phone}`}
                className="text-primary flex h-11 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold"
              >
                <Phone className="size-4" />
                {CONTACT_INFO.phone}
              </a>
              <PublicHeaderAuth
                className="w-full flex-col"
                linkClassName="w-full"
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}