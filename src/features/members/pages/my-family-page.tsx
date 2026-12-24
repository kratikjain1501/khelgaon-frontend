import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { ApiError } from '@/lib/api/client';
import { listMyFamily } from '@/lib/api/members';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { useAuthStore } from '@/stores/auth.store';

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
        description="Family members on your household mobile. To add or update someone, contact Khelgaon admin — Super Admin maintains this list."
      />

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
        <p className="text-muted-foreground text-sm">
          No family members are listed yet. Ask admin to add them under Members &amp;
          Family so you can select them during enrollment.
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {familyQuery.data?.map((row) => (
          <article
            key={row.linkId}
            className="rounded-2xl border bg-white p-5 shadow-sm"
          >
            <div className="min-w-0">
              <h2 className="text-lg font-bold">{row.name}</h2>
              <p className="text-sm text-neutral-600">
                {row.relationshipLabel ?? 'Family member'}
              </p>
              <dl className="mt-3 space-y-1 text-sm">
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Aadhar:</dt>
                  <dd className="font-medium">
                    {formatAadharDisplay(row.aadharNo)}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">Mobile:</dt>
                  <dd className="font-medium">{row.mobileNo}</dd>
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
          </article>
        ))}
      </div>
    </div>
  );
}