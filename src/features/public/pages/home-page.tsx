import { Link } from '@tanstack/react-router';

import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Images,
  IndianRupee,
  MapPin,
  Medal,
  Phone,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserCircle,
  Users,
  Waves,
  Zap,
} from 'lucide-react';

import { AppLogo } from '@/components/brand/app-logo';
import { PageContainer } from '@/components/layout/page-container';
import { SectionHeader } from '@/components/layout/section-header';
import { Button } from '@/components/ui/button';
import { SportsGrid } from '@/features/public/components/sports-grid';
import { SportsMarquee } from '@/features/public/components/sports-marquee';
import { CONTACT_INFO } from '@/features/public/data/navigation';
import { usePublicSportsMeta } from '@/features/public/hooks/use-public-sports-meta';
import { pageSectionClasses, uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

const SPORT_SEARCH = { sportId: undefined } as const;

const STATIC_STATS = [
  { value: '250', label: 'Bigha Campus', icon: Sparkles },
  { value: '23 Cr', label: 'Indoor Hall', icon: Target },
  { value: '20 KV', label: 'Solar Power', icon: Zap },
] as const;

const STEPS = [
  {
    step: '01',

    title: 'Explore Sports',

    description: 'Dekho kaunse games & facilities available hain.',

    icon: Trophy,
  },

  {
    step: '02',

    title: 'Check Fees & Plans',

    description: 'Membership aur coaching fees compare karo.',

    icon: IndianRupee,
  },

  {
    step: '03',

    title: 'Register Online',

    description: 'Upar apna option chuno — booking ya enrollment.',

    icon: CheckCircle2,
  },
] as const;

const EXPLORE_LINKS = [
  {
    to: '/fee-structure' as const,

    label: 'Fee Structure',

    description: 'Coaching & membership plans',

    icon: IndianRupee,

    accent: 'hover:border-amber-300',

    iconBg: 'bg-amber-50 text-amber-700',
  },

  {
    to: '/membership' as const,

    label: 'Membership',

    description: 'Join as a member',

    icon: UserCircle,

    accent: 'hover:border-secondary/40',

    iconBg: 'bg-secondary/10 text-secondary',
  },

  {
    to: '/enquiry' as const,

    label: 'Enquiry',

    description: 'Koi sawaal? Humse pucho',

    icon: Users,

    accent: 'hover:border-violet-300',

    iconBg: 'bg-violet-50 text-violet-700',
  },

  {
    to: '/gallery' as const,

    label: 'Gallery',

    description: 'Campus & facilities photos',

    icon: Images,

    accent: 'hover:border-primary/30',

    iconBg: 'bg-primary/10 text-primary',
  },
] as const;

const HIGHLIGHTS = [
  {
    icon: Trophy,
    titleKey: 'sports' as const,
    descriptionKey: 'sports' as const,
    span: 'lg:col-span-2',
    featured: true,
  },

  {
    icon: Target,
    title: 'International Facilities',
    description: 'Indoor hall, astroturf hockey, rifle range.',
    span: '',
    featured: false,
  },
  {
    icon: Waves,
    title: 'Olympic Swimming Pool',
    description: 'Flexible morning & evening membership plans.',
    span: '',
    featured: false,
  },
  {
    icon: Sparkles,
    title: '250 Bigha Sports Village',
    description: 'Chitrakoot Nagar, Udaipur — built for champions.',
    span: 'lg:col-span-2',
    featured: false,
  },
] as const;

export function HomePage() {
  const {
    sports,
    countWithPlus,
    names,
    isLoading: sportsLoading,
  } = usePublicSportsMeta();

  const sportsHighlightTitle = names.length
    ? `${countWithPlus} Sports Disciplines`
    : 'Sports Disciplines';
  const sportsHighlightDescription = names.length
    ? `${names.slice(0, 6).join(', ')}${names.length > 6 ? ' & more.' : '.'}`
    : 'Basketball, volleyball, tennis, swimming, archery, kabaddi & more.';

  const stats = [
    STATIC_STATS[0],
    { value: countWithPlus, label: 'Sports', icon: Medal },
    ...STATIC_STATS.slice(1),
  ];

  return (
    <div className="bg-background">
      {/* Hero */}

      <section className="home-hero-pattern relative overflow-hidden">
        <div className="from-primary/10 via-background absolute inset-0 bg-gradient-to-br to-brand-accent/5" />

        <div className="bg-primary/8 absolute -top-40 -right-20 size-[28rem] rounded-full blur-3xl" />

        <div className="bg-brand-accent/10 absolute -bottom-32 -left-16 size-80 rounded-full blur-3xl" />

        <div className={cn('relative', pageSectionClasses('wide', 'hero'))}>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <div className="home-stagger-1 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-semibold text-primary">
                <Star className="size-4 fill-brand-accent text-brand-accent" />
                Rajasthan&apos;s Premier Sports Campus
              </div>

              <h1 className="home-stagger-2 text-foreground mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Train. Compete.{' '}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Excel.
                </span>
              </h1>

              <p className="home-stagger-3 text-muted-foreground mt-5 max-w-lg text-base leading-relaxed sm:text-lg">
                <span className="text-foreground font-semibold">
                  Maharana Pratap Khel Gaon
                </span>{' '}
                — world-class coaching, Olympic-standard facilities, and a
                thriving athlete community in Udaipur.
              </p>

              <div className="home-stagger-4 mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="text-primary size-4 shrink-0" />
                Chitrakoot Nagar, Udaipur, Rajasthan
              </div>

              {/* Single decision point — Book vs Enroll (only here on the page) */}

              <div className="home-stagger-4 mt-8">
                <p className="text-foreground mb-3 text-sm font-semibold">
                  Aap kya karna chahte ho?
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Link
                    to="/bookings"
                    search={SPORT_SEARCH}
                    className="group rounded-2xl border-2 border-primary/20 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                  >
                    <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
                      <CalendarCheck className="size-5" />
                    </div>

                    <h3 className="text-foreground mt-3 font-bold">
                      Book a Slot
                    </h3>

                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                      Court, ground ya pool — facility ka time slot reserve
                      karo.
                    </p>

                    <span className="text-primary mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                      Slot book karo
                      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>

                  <Link
                    to="/enroll"
                    search={SPORT_SEARCH}
                    className="group rounded-2xl border-2 border-secondary/20 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-secondary hover:shadow-md"
                  >
                    <div className="bg-secondary/10 text-secondary flex size-11 items-center justify-center rounded-xl">
                      <ClipboardList className="size-5" />
                    </div>

                    <h3 className="text-foreground mt-3 font-bold">
                      Enroll for Coaching
                    </h3>

                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                      Training program, membership ya long-term registration.
                    </p>

                    <span className="text-secondary mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                      Enrollment shuru karo
                      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </div>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {stats.map(({ value, label, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-border/80 bg-card/80 px-3 py-3 backdrop-blur-sm"
                  >
                    <Icon className="text-primary mb-1 size-4" />

                    <dt className="text-foreground text-xl font-bold">
                      {value}
                    </dt>

                    <dd className="text-muted-foreground text-[11px] sm:text-xs">
                      {label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Logo showcase */}

            <div className="relative flex items-center justify-center py-6 lg:py-0">
              <div className="border-brand-accent/15 absolute size-72 rounded-full border-2 sm:size-80" />

              <div className="border-primary/10 absolute size-[22rem] rounded-full border sm:size-96" />

              <div className="bg-brand-accent/20 absolute size-48 rounded-full blur-3xl" />

              <div className="home-logo-float relative">
                <div className="rounded-[2rem] border border-white/60 bg-card p-8 shadow-[0_20px_60px_-15px_rgba(29,78,216,0.25)] ring-4 ring-brand-accent/25 sm:p-10 lg:p-12">
                  <AppLogo
                    showLink={false}
                    size="2xl"
                    imageClassName="max-w-[min(100%,18rem)] sm:max-w-[22rem] lg:max-w-[26rem]"
                  />
                </div>
              </div>

              <div className="absolute top-8 -left-2 hidden rounded-2xl border border-border bg-card px-4 py-2.5 shadow-lg sm:block lg:-left-6">
                <p className="text-primary text-lg font-bold">
                  {countWithPlus}
                </p>

                <p className="text-muted-foreground text-xs">Sports</p>
              </div>

              <div className="absolute -right-2 bottom-10 hidden rounded-2xl border border-border bg-card px-4 py-2.5 shadow-lg sm:block lg:-right-6">
                <p className="text-primary text-lg font-bold">250</p>

                <p className="text-muted-foreground text-xs">Bigha Campus</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SportsMarquee />

      {/* Explore — no book/enroll repeat */}

      <PageContainer width="wide">
        <SectionHeader
          eyebrow="Explore MPKG"
          title="Pehle jaankari lo, phir register karo"
          subtitle="Slot booking aur enrollment upar hero section mein hai — yahan fees, membership aur campus info dekho."
          className="mb-8"
        />

        <div
          className={cn(
            'grid sm:grid-cols-2 lg:grid-cols-4',
            uiConfig.gap.grid,
          )}
        >
          {EXPLORE_LINKS.map(
            ({ to, label, description, icon: Icon, accent, iconBg }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  'group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',

                  accent,
                )}
              >
                <div
                  className={cn(
                    'flex size-11 items-center justify-center rounded-xl',
                    iconBg,
                  )}
                >
                  <Icon className="size-5" />
                </div>

                <h3 className="text-foreground mt-4 font-bold">{label}</h3>

                <p className="text-muted-foreground mt-1 text-sm">
                  {description}
                </p>

                <ArrowRight className="text-muted-foreground mt-3 size-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </Link>
            ),
          )}
        </div>
      </PageContainer>

      <PageContainer
        width="wide"
        className="border-y border-border bg-muted/40"
      >
        <SectionHeader
          align="center"
          eyebrow="How It Works"
          title="3 Simple Steps"
          className="mb-10"
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ step, title, description, icon: Icon }, index) => (
            <article
              key={step}
              className="relative rounded-2xl border border-border bg-card p-6 text-center shadow-sm"
            >
              {index < STEPS.length - 1 ? (
                <div className="bg-border absolute top-1/2 -right-3 hidden h-px w-6 md:block lg:w-10" />
              ) : null}

              <div className="text-primary/15 text-5xl font-black">{step}</div>

              <div className="icon-surface-primary mx-auto -mt-2 mb-4 flex size-12 items-center justify-center rounded-xl">
                <Icon className="size-5 text-primary" />
              </div>

              <h3 className="font-bold text-foreground">{title}</h3>

              <p className="text-muted-foreground mt-2 text-sm">
                {description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Button asChild variant="outline" className="font-semibold">
            <Link to="/sports">
              Saari sports dekho
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </PageContainer>

      <PageContainer width="wide">
        <SectionHeader
          align="center"
          eyebrow="Why MPKG"
          title="Udaipur ka Sports Destination"
          className="mb-8"
        />

        <div
          className={cn(
            'grid sm:grid-cols-2 lg:grid-cols-4',
            uiConfig.gap.grid,
          )}
        >
          {HIGHLIGHTS.map((item) => {
            const { icon: Icon, span, featured } = item;
            const title =
              'title' in item ? item.title : sportsHighlightTitle;
            const description =
              'description' in item
                ? item.description
                : sportsHighlightDescription;

            return (
              <article
                key={title}
                className={cn(
                  'rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md',

                  span,

                  featured &&
                    'bg-gradient-to-br from-primary/5 to-brand-accent/5',
                )}
              >
                <div
                  className={cn(
                    'mb-4 flex size-12 items-center justify-center rounded-xl',

                    featured
                      ? 'bg-primary text-primary-foreground'
                      : 'icon-surface-primary',
                  )}
                >
                  <Icon className={cn('size-6', !featured && 'text-primary')} />
                </div>

                <h3 className="text-lg font-bold text-foreground">{title}</h3>

                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {description}
                </p>
              </article>
            );
          })}
        </div>
      </PageContainer>

      <PageContainer width="wide" className="border-t border-border bg-card">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            eyebrow="Our Sports"
            title="Campus mein ye sports hain"
            subtitle="Enroll ya booking ke liye upar wala section use karo."
          />

          <Link
            to="/sports"
            className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10"
          >
            Full sports list
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {sportsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-border bg-muted"
              />
            ))}
          </div>
        ) : (
          <SportsGrid sports={sports} limit={8} variant="showcase" />
        )}
      </PageContainer>

      <PageContainer width="wide">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-secondary px-8 py-12 text-center text-primary-foreground shadow-xl sm:px-12 lg:py-14">
          <div className="from-brand-accent/30 absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] via-transparent to-transparent" />

          <div className="relative">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Kuch clear nahi hai?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-base text-white/85">
              Enquiry bhejo ya seedha call karo — hum aapko sahi option
              batayenge: slot booking ya enrollment.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-12 bg-card font-bold text-primary shadow-md hover:bg-card/90"
              >
                <Link to="/enquiry">Submit Enquiry</Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-white/50 bg-card/10 font-semibold text-white hover:bg-card/20"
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
