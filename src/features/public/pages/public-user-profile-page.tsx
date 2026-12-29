import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { getPublicProfile } from '@/lib/api/public-profile';
import { formatDate } from '@/lib/format/date';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { ApiError } from '@/lib/api/client';
import { AppLogo } from '@/components/brand/app-logo';
import { Button } from '@/components/ui/button';
import { displayIdCardRoleLabel } from '@/lib/id-card/display-role-label';
import { idCardHighlightLabel } from '@/lib/id-card/role-labels';

type PublicUserProfilePageProps = {
  publicProfileId: string;
  highlightRole?: string;
};

export function PublicUserProfilePage({
  publicProfileId,
  highlightRole,
}: PublicUserProfilePageProps) {
  const profileQuery = useQuery({
    queryKey: ['public-profile', publicProfileId],
    queryFn: () => getPublicProfile(publicProfileId),
  });

  if (profileQuery.isLoading) {
    return (
      <PageShell>
        <p className="py-20 text-center text-neutral-600">Loading profile…</p>
      </PageShell>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <PageShell>
        <div className="mx-auto max-w-lg py-20 text-center">
          <h1 className="text-xl font-bold text-neutral-900">Profile not found</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {profileQuery.error instanceof ApiError
              ? profileQuery.error.message
              : 'This ID card or QR link may be invalid or inactive.'}
          </p>
          <Button asChild className="mt-6" variant="outline">
            <Link to="/">Back to Khelgaon</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const profile = profileQuery.data;
  const highlightedLabel = idCardHighlightLabel(highlightRole);

  return (
    <PageShell>
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xl">
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 px-6 py-8 text-white sm:px-10">
            <div className="flex flex-wrap items-start gap-6">
              <div className="size-28 shrink-0 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10 sm:size-32">
                <img
                  src={profile.photoUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-bold sm:text-3xl">
                  {profile.holderName}
                </h1>
                <p className="mt-1 text-emerald-100">
                  Father / guardian: {profile.fatherName}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.roleLabels.map((label) => {
                    const displayLabel = displayIdCardRoleLabel(label);

                    return (
                      <span
                        key={label}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          highlightedLabel && label === highlightedLabel
                            ? 'bg-white text-emerald-900'
                            : 'bg-white/15 text-white'
                        }`}
                      >
                        {displayLabel}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-8 p-6 sm:grid-cols-2 sm:p-10">
            <section className="space-y-4">
              <h2 className="text-sm font-bold tracking-wide text-neutral-500 uppercase">
                Contact
              </h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-neutral-500">Mobile</dt>
                  <dd className="text-lg font-semibold">
                    <a
                      href={`tel:${profile.mobileNo}`}
                      className="text-emerald-800 underline-offset-2 hover:underline"
                    >
                      {profile.mobileNo}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Emergency</dt>
                  <dd className="font-medium">
                    <a href={`tel:${profile.emergencyNumber}`}>
                      {profile.emergencyNumber}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Address</dt>
                  <dd className="font-medium text-neutral-900">
                    {profile.address ?? '—'}
                    {profile.pincode ? ` · ${profile.pincode}` : ''}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="space-y-4">
              <h2 className="text-sm font-bold tracking-wide text-neutral-500 uppercase">
                Identity
              </h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-neutral-500">Aadhar</dt>
                  <dd className="font-mono text-lg font-semibold tracking-wide">
                    {formatAadharDisplay(profile.aadharNo)}
                  </dd>
                </div>
                {profile.dateOfBirth ? (
                  <div>
                    <dt className="text-neutral-500">Date of birth</dt>
                    <dd className="font-medium">
                      {formatDate(profile.dateOfBirth)}
                    </dd>
                  </div>
                ) : null}
                {profile.bloodGroup ? (
                  <div>
                    <dt className="text-neutral-500">Blood group</dt>
                    <dd className="font-medium">{profile.bloodGroup}</dd>
                  </div>
                ) : null}
              </dl>
            </section>
          </div>

          {profile.guardian ? (
            <div className="border-t border-neutral-100 bg-neutral-50/80 px-6 py-6 sm:px-10">
              <h2 className="text-sm font-bold text-neutral-700">
                Primary member contact
              </h2>
              <p className="mt-2 text-sm text-neutral-600">
                {profile.guardian.name}
                {profile.guardian.relationshipLabel
                  ? ` (${profile.guardian.relationshipLabel})`
                  : ''}{' '}
                —{' '}
                <a
                  href={`tel:${profile.guardian.mobileNo}`}
                  className="font-semibold text-emerald-800"
                >
                  {profile.guardian.mobileNo}
                </a>
              </p>
              <Link
                to="/user/$publicProfileId"
                params={{
                  publicProfileId: profile.guardian.publicProfileId,
                }}
                search={{ role: '' }}
                className="text-link mt-2 inline-block text-sm font-medium"
              >
                View member profile
              </Link>
            </div>
          ) : null}
        </div>

        <p className="text-muted-foreground mx-auto mt-8 max-w-2xl text-center text-xs">
          Shown when a Khelgaon ID card QR is scanned — for verification and
          family contact.
        </p>
      </main>
    </PageShell>
  );
}

function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-neutral-50">
      <header className="border-b border-emerald-100/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4">
          <AppLogo size="sm" />
          <p className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">
            Khelgaon profile
          </p>
        </div>
      </header>
      {children}
    </div>
  );
}
