import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { ApiError } from '@/lib/api/client';
import { listMyFamily } from '@/lib/api/members';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { useAuthStore } from '@/stores/auth.store';
import { uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

export function MyFamilyPage() {
  const user = useAuthStore((state) => state.user);

  const familyQuery = useQuery({
    queryKey: ['my-family'],
    queryFn: listMyFamily,
    enabled: Boolean(user),
  });

  if (!user?.id) {
    return null;
  }

  return (
    <div className="space-y-8">
      <MemberPageHero
        title="My Family"
        description="People linked to your member account. Enroll using the same mobile OTP; each person needs their own Aadhar. Updates are done by Khelgaon admin."
      />

      <div
        className={cn(
          uiConfig.surfaces.panel,
          'border-primary/20 bg-primary/5 p-4 dark:bg-primary/10',
        )}
      >
        <p className="text-muted-foreground text-sm">
          Household account:{' '}
          <span className="text-foreground font-semibold">{user.name}</span>
          {' · '}
          <span className="text-foreground font-medium">{user.mobileNo}</span>
        </p>
      </div>

      {familyQuery.isLoading ? (
        <p className="text-muted-foreground text-sm">Loading family members...</p>
      ) : null}

      {familyQuery.isError ? (
        <p className="alert-error">
          {familyQuery.error instanceof ApiError
            ? familyQuery.error.message
            : 'Unable to load your family members.'}
        </p>
      ) : null}

      {familyQuery.data?.length === 0 ? (
        <div
          className={cn(
            uiConfig.surfaces.card,
            'text-muted-foreground px-6 py-10 text-center text-sm',
          )}
        >
          No family members listed yet. Ask admin to add them under{' '}
          <span className="text-foreground font-medium">Members &amp; Family</span>{' '}
          so you can pick them during enrollment.
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {familyQuery.data?.map((row) => (
          <article
            key={row.linkId}
            className={cn(uiConfig.surfaces.card, 'p-5')}
          >
            <div className="flex items-start gap-3">
              <div className="bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg">
                <Users className="size-5 opacity-80" aria-hidden />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{row.name}</h2>
                  {row.relationshipLabel ? (
                    <span className="bg-primary/15 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium dark:bg-primary/25">
                      {row.relationshipLabel}
                    </span>
                  ) : null}
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  On your household with{' '}
                  <span className="text-foreground font-medium">{user.name}</span>
                </p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">Aadhar:</dt>
                    <dd className="text-foreground font-medium">
                      {formatAadharDisplay(row.aadharNo)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">Mobile:</dt>
                    <dd className="text-foreground font-medium">{row.mobileNo}</dd>
                  </div>
                </dl>
                {row.publicProfileId ? (
                  <Link
                    to="/user/$publicProfileId"
                    params={{ publicProfileId: row.publicProfileId }}
                    search={{ role: '' }}
                    className="text-link mt-3 inline-block text-sm"
                  >
                    View profile and QR code
                  </Link>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}