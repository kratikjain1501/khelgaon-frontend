import { Link } from '@tanstack/react-router';
import { cn } from '@/lib/utils';

export const BRAND_LOGO_SRC = '/images/logo.png';
export const BRAND_LOGO_ALT =
  'MPKG Udaipur — Maharana Pratap Khelgaon';

type AppLogoProps = {
  className?: string;
  imageClassName?: string;
  linkTo?: string;
  showLink?: boolean;
};

const sizeClasses = {
  /** Compact height for sticky site header — avoids crowding nav links */
  nav: 'h-9 sm:h-10',
  sm: 'h-12 sm:h-14',
  md: 'h-16 sm:h-20',
  lg: 'h-28 sm:h-36 lg:h-40',
  xl: 'h-36 sm:h-44 lg:h-52 xl:h-56',
  '2xl': 'h-44 sm:h-52 lg:h-60 xl:h-64',
} as const;

type AppLogoSize = keyof typeof sizeClasses;

type AppLogoWithSizeProps = AppLogoProps & {
  size?: AppLogoSize;
};

export function AppLogo({
  className,
  imageClassName,
  linkTo = '/',
  showLink = true,
  size = 'md',
}: AppLogoWithSizeProps) {
  const image = (
    <img
      src={BRAND_LOGO_SRC}
      alt={BRAND_LOGO_ALT}
      className={cn('w-auto object-contain', sizeClasses[size], imageClassName)}
    />
  );

  if (!showLink) {
    return <div className={cn('inline-flex items-center', className)}>{image}</div>;
  }

  return (
    <Link to={linkTo} className={cn('inline-flex items-center', className)}>
      {image}
    </Link>
  );
}
