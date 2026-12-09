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
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'max-w-3xl space-y-3',
        centered && 'mx-auto text-center',
        !centered && 'mr-auto',
        className,
      )}
    >
      {eyebrow ? (
        <div
          className={cn(
            'flex items-center gap-2.5',
            centered && 'justify-center',
          )}
        >
          <span
            className="bg-brand-accent h-1 w-10 shrink-0 rounded-full"
            aria-hidden
          />
          <p className={uiConfig.typography.sectionEyebrow}>{eyebrow}</p>
        </div>
      ) : null}

      <h2 className={cn(uiConfig.typography.sectionTitle, 'text-balance')}>
        {title}
      </h2>

      {subtitle ? (
        <p
          className={cn(
            uiConfig.typography.sectionSubtitle,
            '!mt-0',
            centered && 'mx-auto max-w-2xl',
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}