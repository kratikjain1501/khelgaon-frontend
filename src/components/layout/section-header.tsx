import { uiConfig } from '@/styles/ui-config';

import { cn } from '@/lib/utils';

type SectionHeaderProps = {
  eyebrow?: string;

  title: string;

  subtitle?: string;

  align?: 'left' | 'center';

  className?: string;
};

export function SectionHeader({
  eyebrow,

  title,

  subtitle,

  align = 'left',

  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        align === 'center' && 'text-center',

        className,
      )}
    >
      {eyebrow ? (
        <p className={uiConfig.typography.sectionEyebrow}>{eyebrow}</p>
      ) : null}

      <h2
        className={cn(
          uiConfig.typography.sectionTitle,

          eyebrow && 'mt-1',

          !eyebrow && 'mt-0',
        )}
      >
        {title}
      </h2>

      {subtitle ? (
        <p
          className={cn(
            uiConfig.typography.sectionSubtitle,

            align === 'center' && 'mx-auto max-w-2xl',
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
