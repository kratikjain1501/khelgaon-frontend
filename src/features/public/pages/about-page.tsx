import { Link } from '@tanstack/react-router';
import {
  Building2,
  CheckCircle2,
  Landmark,
  MapPin,
  Sparkles,
  Sun,
  Target,
  Trophy,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { SectionHeader } from '@/components/layout/section-header';
import { PageBanner } from '@/features/public/components/page-banner';
import { ABOUT_CONTENT } from '@/features/public/data/site-content';
import { uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

const STAT_ICONS = [Landmark, Building2, Sun, Trophy] as const;

export function AboutPage() {
  return (
    <>
      <PageBanner title={ABOUT_CONTENT.title} subtitle={ABOUT_CONTENT.subtitle} />

      {/* Intro */}
      <PageContainer width="wide">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeader
              eyebrow="Our Story"
              title={ABOUT_CONTENT.established.title}
              subtitle={ABOUT_CONTENT.established.subtitle}
            />
            <div className="mt-6 space-y-4 text-foreground leading-relaxed">
              {ABOUT_CONTENT.intro.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className={cn(uiConfig.surfaces.card, 'overflow-hidden p-0')}>
            <img
              src={ABOUT_CONTENT.heroImage.src}
              alt={ABOUT_CONTENT.heroImage.alt}
              className="aspect-[4/3] size-full object-cover"
            />
          </div>
        </div>
      </PageContainer>

      {/* Stats */}
      <section className="border-y border-border bg-muted/40">
        <PageContainer width="wide" spacing="compact">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_CONTENT.stats.map(({ value, label }, index) => {
              const Icon = STAT_ICONS[index] ?? Trophy;

              return (
              <div
                key={label}
                className={cn(uiConfig.surfaces.card, 'p-5 text-center sm:text-left')}
              >
                <Icon className="text-primary mx-auto mb-2 size-6 sm:mx-0" />
                <p className="text-primary text-2xl font-bold">{value}</p>
                <p className="text-muted-foreground text-sm">{label}</p>
              </div>
            );
            })}
          </div>
        </PageContainer>
      </section>

      {/* Vision & Mission */}
      <PageContainer width="wide">
        <SectionHeader
          align="center"
          eyebrow="Purpose"
          title="Vision & Mission"
          className="mb-8"
        />
        <div className="grid gap-6 md:grid-cols-2">
          <div className={cn(uiConfig.surfaces.card, 'p-6')}>
            <div className="icon-surface-primary mb-4 flex size-12 items-center justify-center rounded-xl">
              <Target className="size-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Vision</h3>
            <p className="text-muted-foreground mt-3 leading-relaxed">
              {ABOUT_CONTENT.vision}
            </p>
          </div>
          <div className={cn(uiConfig.surfaces.card, 'p-6')}>
            <div className="icon-surface-primary mb-4 flex size-12 items-center justify-center rounded-xl">
              <Sparkles className="size-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Mission</h3>
            <p className="text-muted-foreground mt-3 leading-relaxed">
              {ABOUT_CONTENT.mission}
            </p>
          </div>
        </div>
      </PageContainer>

      {/* Timeline */}
      <section className="border-t border-border bg-card">
        <PageContainer width="wide">
          <SectionHeader
            eyebrow="Milestones"
            title="How MPKG Took Shape"
            subtitle="From land allotment to international-standard facilities — the journey of Maharana Pratap Khelgaon."
            className="mb-10"
          />

          <ol className="relative space-y-8 border-l-2 border-primary/20 pl-8">
            {ABOUT_CONTENT.timeline.map((item) => (
              <li key={item.year} className="relative">
                <span className="bg-primary absolute top-1 -left-[2.35rem] size-4 rounded-full ring-4 ring-card" />
                <p className="text-primary text-sm font-bold">{item.year}</p>
                <h3 className="text-foreground mt-1 text-lg font-semibold">{item.title}</h3>
                <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-relaxed">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </PageContainer>
      </section>

      {/* Society & governance */}
      <PageContainer width="wide">
        <SectionHeader
          eyebrow="Governance"
          title="Maharana Pratap Khelgaon Society"
          className="mb-6"
        />
        <div className="space-y-4 text-foreground leading-relaxed">
          {ABOUT_CONTENT.society.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {ABOUT_CONTENT.highlights.map((item) => (
            <li
              key={item}
              className="flex gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
              <span className="text-foreground text-sm leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </PageContainer>

      {/* Facilities */}
      <section className="border-t border-border bg-muted/30">
        <PageContainer width="wide">
          <SectionHeader
            eyebrow="Campus"
            title="Facilities at a Glance"
            subtitle="Spread across 250 Bigha in Chitrakoot Nagar, Udaipur."
            className="mb-8"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ABOUT_CONTENT.facilities.map((facility) => (
              <div
                key={facility}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
              >
                <Trophy className="text-primary mt-0.5 size-4 shrink-0" />
                <span className="text-foreground text-sm">{facility}</span>
              </div>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* Location & CTA */}
      <PageContainer width="wide">
        <div className={cn(uiConfig.surfaces.card, 'flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8')}>
          <div className="flex gap-4">
            <div className="icon-surface-primary flex size-12 shrink-0 items-center justify-center rounded-xl">
              <MapPin className="size-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Visit MPKG Udaipur</h3>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {ABOUT_CONTENT.location}
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="bg-primary text-primary-foreground inline-flex shrink-0 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
          >
            Contact Us
          </Link>
        </div>
      </PageContainer>
    </>
  );
}
