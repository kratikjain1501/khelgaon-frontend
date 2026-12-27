import { PageInner } from '@/components/layout/page-container';
import { BRAND_NAME } from '@/lib/brand';
import { uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

type PageBannerProps = {
  title: string;
  subtitle?: string;
};

export function PageBanner({ title, subtitle }: PageBannerProps) {
  return (
    <section className="home-hero-pattern relative overflow-hidden border-b border-border">
      <div className="from-primary/10 via-background absolute inset-0 bg-gradient-to-br to-background" />
      <PageInner width="wide" className={cn('relative', uiConfig.section.compact)}>
        <div className="max-w-3xl">
          <div className="flex items-center gap-2.5">
            <span
              className="bg-brand-accent h-1 w-10 rounded-full"
              aria-hidden
            />
            <p className={uiConfig.typography.sectionEyebrow}>{BRAND_NAME}</p>
          </div>
          <h1 className="text-foreground mt-3 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className={cn(uiConfig.typography.sectionSubtitle, 'max-w-2xl')}>
              {subtitle}
            </p>
          ) : null}
        </div>
      </PageInner>
    </section>
  );
}