import { Images, Trophy, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { SiteContentType } from '@/lib/api/site-content';
import { cn } from '@/lib/utils';

const PLACEHOLDER_ICONS: Record<SiteContentType, LucideIcon> = {
  achievement: Trophy,
  activity: Images,
};

type ContentImageProps = {
  src: string | null | undefined;
  alt: string;
  type: SiteContentType;
  className?: string;
};

/** Photo for an achievement or activity, with a branded placeholder when there is none. */
export function ContentImage({ src, alt, type, className }: ContentImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = src?.trim();

  if (!imageSrc || failedSrc === imageSrc) {
    const Icon = PLACEHOLDER_ICONS[type];

    return (
      <div
        {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
        className={cn(
          'from-primary/15 via-primary/5 to-brand-accent/25 text-primary/45 flex items-center justify-center bg-gradient-to-br',
          className,
        )}
      >
        <Icon className="size-10" aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(imageSrc)}
      className={cn('object-cover', className)}
    />
  );
}
