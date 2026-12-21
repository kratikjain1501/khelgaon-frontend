import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  Dumbbell,
  MapPin,
  Phone,
  Star,
  Target,
  Waves,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AppLogo } from '@/components/brand/app-logo';
import { PageContainer } from '@/components/layout/page-container';
import { SectionHeader } from '@/components/layout/section-header';
import { Button } from '@/components/ui/button';
import { SiteContentGrid } from '@/features/public/components/site-content-grid';
import { SportsGrid } from '@/features/public/components/sports-grid';
import { CONTACT_INFO } from '@/features/public/data/navigation';
import { usePublicSiteContent } from '@/features/public/hooks/use-public-data';
import { usePublicSportsMeta } from '@/features/public/hooks/use-public-sports-meta';
import { pageSectionClasses, uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

const NO_SPORT_SEARCH = { sportId: undefined } as const;

/** Number of achievements / activities previewed on the home page. */
const HOME_PREVIEW_COUNT = 3;

const FACILITIES = [
  {
    icon: Dumbbell,
    title: 'Indoor & outdoor arenas',
    description:
      'Multi-sport halls, courts, and grounds built for training and competition.',
    featured: true,
  },
  {
    icon: Waves,
    title: 'Olympic-size pool',
    description: 'Morning and evening swim memberships & coaching.',
    featured: false,
  },
  {
    icon: Target,
    title: 'Precision sports',
    description: 'Archery, rifle range, and dedicated coaching zones.',
    featured: false,
  },
] as const;

function SectionTop({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  action: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:mb-10 lg:flex-row lg:items-end">
      <SectionHeader
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        className="mb-0 max-w-2xl"
      />
      {action}
    </div>
  );
}

function ViewAllButton({
  to,
  label,
}: {
  to: '/sports' | '/achievements' | '/gallery';
  label: string;
}) {
  return (
    <Button
      asChild
      variant="outline"
      size="lg"
      className="h-11 shrink-0 rounded-full px-6 font-semibold"
    >
      <Link to={to}>
        {label}
        <ArrowRight className="size-4" />
      </Link>
    </Button>
  );
}

export function HomePage() {
  const {
    sports,
    countWithPlus,
    isLoading: sportsLoading,
  } = usePublicSportsMeta();
  const { data: achievements = [] } = usePublicSiteContent('achievement');
  const { data: activities = [] } = usePublicSiteContent('activity');

  return (
    <div className="bg-background">
      <section className="home-hero-pattern home-stadium-glow relative overflow-hidden">
        <div className="from-primary/8 via-background absolute inset-0 bg-gradient-to-b to-background" />
        <div className="bg-brand-accent/15 absolute -top-32 right-0 size-[22rem] rounded-full blur-3xl" />

        <div className={cn('relative', pageSectionClasses('wide', 'hero'))}>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex min-w-0 flex-col justify-center">
              <div className="home-stagger-1 inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-card/90 px-4 py-1.5 text-xs font-bold tracking-widest text-primary uppercase backdrop-blur-sm">
                <Star className="size-4 fill-brand-accent text-brand-accent" />
                MPKG · Udaipur
              </div>

              <h1 className="home-stagger-2 text-foreground mt-6 max-w-xl text-4xl leading-[1.08] font-extrabold tracking-tight text-balance uppercase sm:text-5xl lg:text-[3.25rem]">
                Play with{' '}
                <span className="from-primary to-brand-secondary bg-gradient-to-r bg-clip-text text-transparent">
                  purpose
                </span>
              </h1>

              <p className="home-stagger-3 text-muted-foreground mt-5 max-w-lg text-base leading-relaxed sm:text-lg">
                Maharana Pratap Khel Gaon — coaching, competitions, and
                Olympic-standard infrastructure for athletes at every level.
              </p>

              <p className="home-stagger-3 text-muted-foreground mt-4 inline-flex items-center gap-2 text-sm">
                <MapPin className="text-primary size-4 shrink-0" />
                Chitrakoot Nagar, Udaipur, Rajasthan
              </p>

              <div className="home-stagger-4 mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2">
                <Link
                  to="/bookings"
                  search={NO_SPORT_SEARCH}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-primary bg-primary p-5 text-primary-foreground shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl sm:p-6"
                >
                  <div
                    className="absolute -right-6 -bottom-6 size-28 rounded-full bg-white/10"
                    aria-hidden
                  />
                  <span className="relative flex size-11 items-center justify-center rounded-xl bg-white/15">
                    <CalendarCheck className="size-6" />
                  </span>
                  <h2 className="relative mt-5 text-lg font-bold">
                    Book a slot
                  </h2>
                  <p className="relative mt-1 text-sm text-white/90">
                    Courts, grounds & pool timings
                  </p>
                  <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                    Book now
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>

                <Link
                  to="/enroll"
                  search={NO_SPORT_SEARCH}
                  className="group flex flex-col rounded-2xl border-2 border-primary/25 bg-card p-5 shadow-md transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg sm:p-6"
                >
                  <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
                    <ClipboardList className="size-6" />
                  </span>
                  <h2 className="text-foreground mt-5 text-lg font-bold">
                    Enroll for coaching
                  </h2>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Programs & long-term registration
                  </p>
                  <span className="text-primary mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                    Start now
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </div>
            </div>

            <div className="relative mx-auto hidden w-full max-w-md items-center justify-center py-6 md:flex lg:max-w-none lg:py-4">
              <div
                className="border-primary/20 absolute aspect-square w-[min(100%,20rem)] rounded-full border-2 border-dashed lg:w-[22rem]"
                aria-hidden
              />
              <div className="home-logo-float relative z-10 w-full max-w-[20rem]">
                <div className="rounded-3xl border border-primary/15 bg-card p-10 shadow-[0_24px_50px_-20px_rgba(29,78,216,0.35)] ring-1 ring-black/5">
                  <AppLogo
                    showLink={false}
                    size="2xl"
                    className="mx-auto flex justify-center"
                    imageClassName="mx-auto max-w-full"
                  />
                </div>
              </div>
              <div className="absolute bottom-0 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-border bg-card/95 px-5 py-2.5 shadow-lg backdrop-blur-sm lg:bottom-2">
                <span className="text-primary text-3xl leading-none font-black tabular-nums">
                  {countWithPlus}
                </span>
                <span className="text-muted-foreground text-xs leading-snug font-bold uppercase">
                  Sports on
                  <br />
                  campus
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PageContainer width="wide">
        <SectionTop
          eyebrow="Disciplines"
          title="Sports we offer"
          subtitle={
            sportsLoading
              ? 'Loading sports from campus…'
              : 'Coaching and dedicated facilities for every discipline on campus.'
          }
          action={<ViewAllButton to="/sports" label="All sports" />}
        />

        {sportsLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[7.25rem] animate-pulse rounded-2xl border border-border bg-muted"
              />
            ))}
          </div>
        ) : (
          <SportsGrid sports={sports} limit={8} variant="showcase" />
        )}
      </PageContainer>

      {achievements.length > 0 ? (
        <section className="border-y border-border bg-card/70">
          <PageContainer as="div" width="wide">
            <SectionTop
              eyebrow="Pride of Khelgaon"
              title="Achievements"
              subtitle="Medals, records and milestones from our athletes and teams."
              action={
                <ViewAllButton to="/achievements" label="All achievements" />
              }
            />
            <SiteContentGrid
              items={achievements.slice(0, HOME_PREVIEW_COUNT)}
            />
          </PageContainer>
        </section>
      ) : null}

      <PageContainer width="wide">
        <SectionHeader
          eyebrow="Campus"
          title="Built for athletes"
          subtitle="World-class infrastructure in the heart of Udaipur."
          className="mb-8 sm:mb-10"
        />
        <div className={cn('grid md:grid-cols-3', uiConfig.gap.grid)}>
          {FACILITIES.map(({ icon: Icon, title, description, featured }) => (
            <article
              key={title}
              className={cn(
                'home-facility-card flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-7',
                featured &&
                  'border-primary/30 bg-gradient-to-br from-primary/[0.07] to-card md:-mt-1 md:mb-1 md:shadow-md',
              )}
            >
              <div
                className={cn(
                  'mb-5 flex size-12 items-center justify-center rounded-2xl',
                  featured
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-primary/10 text-primary',
                )}
              >
                <Icon className="size-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground">{title}</h3>
              <p className="text-muted-foreground mt-2 flex-1 text-sm leading-relaxed">
                {description}
              </p>
            </article>
          ))}
        </div>
      </PageContainer>

      {activities.length > 0 ? (
        <section className="border-y border-border bg-card/70">
          <PageContainer as="div" width="wide">
            <SectionTop
              eyebrow="Gallery"
              title="Life at Khelgaon"
              subtitle="Events, camps and training sessions on campus."
              action={<ViewAllButton to="/gallery" label="Open gallery" />}
            />
            <SiteContentGrid items={activities.slice(0, HOME_PREVIEW_COUNT)} />
          </PageContainer>
        </section>
      ) : null}

      <PageContainer width="wide" spacing="compact">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-5 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.05) 40px, rgba(255,255,255,0.05) 41px)',
            }}
          />
          <div className="from-brand-accent/30 pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-gradient-to-bl to-transparent blur-3xl" />
          <div className="relative mx-auto max-w-lg">
            <p className="text-brand-accent text-xs font-bold tracking-[0.25em] uppercase">
              Still deciding?
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Talk to the MPKG team
            </h2>
            <p className="mx-auto mt-4 text-sm leading-relaxed text-slate-300">
              Submit an enquiry or call us — we will help you choose the right
              sport and plan.
            </p>
            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-brand-accent px-8 font-bold text-slate-900 hover:bg-brand-accent/90"
              >
                <Link to="/enquiry">Submit enquiry</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-slate-500 bg-transparent px-8 font-semibold text-white hover:bg-white/10"
              >
                <a href={`tel:${CONTACT_INFO.phone}`}>
                  <Phone className="size-4" />
                  {CONTACT_INFO.phone}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
