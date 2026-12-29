import type { ReactNode } from 'react';
import { Home, Users } from 'lucide-react';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';

type HouseholdContextBannerProps = {
  memberName: string;
  memberMobileNo: string;
  memberAadharNo: string;
  familyCount?: number;
  variant?: 'panel' | 'form';
};

export function HouseholdContextBanner({
  memberName,
  memberMobileNo,
  memberAadharNo,
  familyCount,
  variant = 'panel',
}: HouseholdContextBannerProps) {
  const isForm = variant === 'form';

  return (
    <div
      className={
        isForm
          ? 'rounded-xl border border-primary/25 bg-primary/5 p-4 dark:border-primary/35 dark:bg-primary/10'
          : 'rounded-xl border border-border bg-muted/30 p-4 dark:bg-muted/20'
      }
    >
      <div className="flex gap-3">
        <IconTile variant={isForm ? 'accent' : 'muted'}>
          {isForm ? (
            <Users className="size-5" aria-hidden />
          ) : (
            <Home className="size-5" aria-hidden />
          )}
        </IconTile>
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {isForm ? 'Adding family member for' : 'Member household'}
          </p>
          <p className="text-foreground truncate text-lg font-semibold">
            {memberName}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Login mobile{' '}
            <span className="text-foreground font-medium">{memberMobileNo}</span>
            {' · '}
            Aadhar{' '}
            <span className="text-foreground font-medium">
              {formatAadharDisplay(memberAadharNo)}
            </span>
          </p>
          {familyCount !== undefined ? (
            <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-xs">
              <Users className="size-3.5 shrink-0 opacity-70" aria-hidden />
              {familyCount === 0
                ? 'No family members linked yet'
                : `${familyCount} family member${familyCount === 1 ? '' : 's'} on this account`}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function IconTile({
  variant,
  children,
}: {
  variant: 'accent' | 'muted';
  children: ReactNode;
}) {
  return (
    <div
      className={
        variant === 'accent'
          ? 'bg-primary/15 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg dark:bg-primary/25'
          : 'bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg'
      }
    >
      {children}
    </div>
  );
}