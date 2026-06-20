import type { ElementType, ReactNode } from 'react';

import {
  pageContainerClasses,
  pageSectionClasses,
  type PageWidth,
  type SectionSpacing,
} from '@/styles/ui-config';

import { cn } from '@/lib/utils';

type PageContainerProps = {
  children: ReactNode;

  width?: PageWidth;

  spacing?: SectionSpacing;

  as?: ElementType;

  className?: string;
};

export function PageContainer({
  children,

  width = 'wide',

  spacing = 'default',

  as: Component = 'section',

  className,
}: PageContainerProps) {
  return (
    <Component className={cn(pageSectionClasses(width, spacing), className)}>
      {children}
    </Component>
  );
}

type PageInnerProps = {
  children: ReactNode;

  width?: PageWidth;

  className?: string;
};

/** Container without vertical section padding (e.g. header/footer inner). */

export function PageInner({
  children,

  width = 'wide',

  className,
}: PageInnerProps) {
  return (
    <div className={cn(pageContainerClasses(width), className)}>{children}</div>
  );
}
