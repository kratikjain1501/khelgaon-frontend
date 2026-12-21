import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { FamilyMemberForm } from '@/features/members/components/member-forms';
import { ApiError } from '@/lib/api/client';
import {
  createMyFamilyMember,
  listMyFamily,
  removeFamilyMember,
  type CreateFamilyMemberPayload,
} from '@/lib/api/members';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { useAuthStore } from '@/stores/auth.store';

export function MyFamilyPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const familyQuery = useQuery({
    queryKey: ['my-family'],
    queryFn: listMyFamily,
    enabled: Boolean(user),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateFamilyMemberPayload) =>
      createMyFamilyMember(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-family'] });
      setShowForm(false);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (linkId: number) => removeFamilyMember(linkId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-family'] });
    },
  });

  if (!user?.id) {
    return null;
  }

  const toggleForm = () => {
    createMutation.reset();
    setShowForm((value) => !value);
  };

  return (
    <div className="space-y-8">
      <MemberPageHero
        title="My Family"
        description="Add your family members here. When you enroll, pick yourself or a family member from the list to get the member discount."
        actions={
          <Button
            type="button"
            variant="secondary"
            className="border-0 bg-white/95 text-emerald-900 hover:bg-white"
            onClick={toggleForm}
          >
            {showForm ? 'Cancel' : 'Add family member'}
          </Button>
        }
      />

      {showForm ? (
        <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">Add a family member</h2>
          <p className="text-muted-foreground mt-1 mb-4 text-sm">
            Each person needs their own Aadhar number. These details are used
            to fill the enrollment form automatically.
          </p>
          <FamilyMemberForm
            memberMobileNo={user.mobileNo ?? ''}
            lockMobile
            isSubmitting={createMutation.isPending}
            errorMessage={
              createMutation.isError
                ? createMutation.error instanceof ApiError
                  ? createMutation.error.message
                  : 'Unable to save the family member. Please try again.'
                : null
            }
            onSubmit={(payload) => createMutation.mutate(payload)}
            onCancel={toggleForm}
          />
        </section>
      ) : null}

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

      {removeMutation.isError ? (
        <p className="alert-error">
          {removeMutation.error instanceof ApiError
            ? removeMutation.error.message
            : 'Unable to remove the family member. Please try again.'}
        </p>
      ) : null}

      {familyQuery.data?.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No family members added yet. Use "Add family member" to add one.
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {familyQuery.data?.map((row) => (
          <article
            key={row.linkId}
            className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm"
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
              <div className="mt-3 flex flex-wrap gap-2">
                {row.roleNames.map((role) => (
                  <span
                    key={role}
                    className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900"
                  >
                    {role}
                  </span>
                ))}
              </div>
              <Link
                to="/user/$publicProfileId"
                params={{ publicProfileId: row.publicProfileId }}
                search={{ role: '' }}
                className="text-link mt-3 inline-block text-sm"
              >
                View profile and QR code
              </Link>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={removeMutation.isPending}
              onClick={() => removeMutation.mutate(row.linkId)}
            >
              Remove
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
