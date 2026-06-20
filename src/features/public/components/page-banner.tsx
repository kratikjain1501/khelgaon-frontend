import { PageInner } from '@/components/layout/page-container';

import { uiConfig } from '@/styles/ui-config';

type PageBannerProps = {
  title: string;

  subtitle?: string;
};

export function PageBanner({ title, subtitle }: PageBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/8 via-background to-background">
      <PageInner width="wide" className={uiConfig.section.compact}>
        <p className={uiConfig.typography.sectionEyebrow}>MPKG Udaipur</p>

        <h1 className="text-foreground mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>

        {subtitle ? (
          <p className={uiConfig.typography.sectionSubtitle}>{subtitle}</p>
        ) : null}
      </PageInner>
    </section>
  );
}
