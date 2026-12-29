import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { HouseholdContextBanner } from '@/features/members/components/household-context-banner';
import {
  FamilyMemberForm,
  MemberForm,
} from '@/features/members/components/member-forms';
import { ApiError } from '@/lib/api/client';
import {
  createFamilyMember,
  createMember,
  listMemberFamily,
  listMembers,
  removeFamilyMember,
  type CreateFamilyMemberPayload,
  type CreateMemberPayload,
  type FamilyMemberRow,
} from '@/lib/api/members';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { uiConfig } from '@/styles/ui-config';
import { cn } from '@/lib/utils';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

const sectionClass = cn(uiConfig.surfaces.card, 'p-4 sm:p-6');

export function MembersManagementPage() {
  const queryClient = useQueryClient();
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [memberFormVersion, setMemberFormVersion] = useState(0);
  const [familyFormVersion, setFamilyFormVersion] = useState(0);

  const membersQuery = useQuery({
    queryKey: ['admin-members'],
    queryFn: listMembers,
  });

  const familyQuery = useQuery({
    queryKey: ['admin-member-family', selectedMemberId],
    queryFn: () => listMemberFamily(selectedMemberId!),
    enabled: selectedMemberId != null,
  });

  const selectedMember =
    membersQuery.data?.find((member) => member.userId === selectedMemberId) ??
    null;

  const familyCount = familyQuery.data?.length ?? 0;

  const createMemberMutation = useMutation({
    mutationFn: (payload: CreateMemberPayload) => createMember(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-members'] });
      setMemberFormVersion((version) => version + 1);
    },
  });

  const createFamilyMutation = useMutation({
    mutationFn: (payload: CreateFamilyMemberPayload) =>
      createFamilyMember(selectedMemberId!, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['admin-member-family', selectedMemberId],
      });
      setFamilyFormVersion((version) => version + 1);
    },
  });

  const removeFamilyMutation = useMutation({
    mutationFn: (linkId: number) => removeFamilyMember(linkId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['admin-member-family', selectedMemberId],
      });
    },
  });

  const selectMember = (memberUserId: number) => {
    createFamilyMutation.reset();
    removeFamilyMutation.reset();
    setSelectedMemberId(memberUserId);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="ui-page-title">Members & Family</h1>
        <p className="text-muted-foreground text-sm">
          Register Khelgaon members and link family to each member account.
          Household login uses the member&apos;s mobile; family get the member
          enrollment discount.
        </p>
      </div>

      <section className={sectionClass}>
        <h2 className="text-lg font-bold">Register a New Member</h2>
        <p className="text-muted-foreground mt-1 mb-4 text-sm">
          The member signs in with this mobile number using OTP.
        </p>
        <MemberForm
          key={memberFormVersion}
          isSubmitting={createMemberMutation.isPending}
          errorMessage={
            createMemberMutation.isError
              ? getErrorMessage(
                  createMemberMutation.error,
                  'Unable to create the member. Please try again.',
                )
              : null
          }
          onSubmit={(payload) => createMemberMutation.mutate(payload)}
        />
        {createMemberMutation.isSuccess ? (
          <p className="alert-success-sm mt-4">Member created successfully.</p>
        ) : null}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className={sectionClass}>
          <div className="flex items-start gap-2">
            <Users className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <h2 className="text-lg font-bold">Members</h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Pick a member — family you add will be linked to that household
                only.
              </p>
            </div>
          </div>

          {membersQuery.isLoading ? (
            <p className="text-muted-foreground mt-4 text-sm">
              Loading members...
            </p>
          ) : null}

          {membersQuery.isError ? (
            <p className="alert-error-sm mt-4">
              {getErrorMessage(membersQuery.error, 'Unable to load members.')}
            </p>
          ) : null}

          {membersQuery.data?.length === 0 ? (
            <p className="text-muted-foreground mt-4 text-sm">
              No members registered yet.
            </p>
          ) : null}

          <ul className="mt-4 space-y-2">
            {membersQuery.data?.map((member) => {
              const isSelected = selectedMemberId === member.userId;

              return (
                <li key={member.userId}>
                  <button
                    type="button"
                    className={cn(
                      'w-full rounded-xl border px-4 py-3 text-left text-sm transition',
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30 dark:bg-primary/15'
                        : 'border-border bg-card hover:border-primary/30 hover:bg-muted/40',
                    )}
                    onClick={() => selectMember(member.userId)}
                  >
                    <span
                      className={cn(
                        'flex items-center justify-between gap-2',
                        isSelected ? 'text-primary' : 'text-foreground',
                      )}
                    >
                      <span className="font-semibold">{member.name}</span>
                      {isSelected ? (
                        <ChevronRight className="size-4 shrink-0" aria-hidden />
                      ) : null}
                    </span>
                    <span className="text-muted-foreground mt-1 block text-xs">
                      {member.mobileNo} · {formatAadharDisplay(member.aadharNo)}
                    </span>
                    {isSelected ? (
                      <span className="text-primary mt-1 block text-xs font-medium">
                        Managing this household →
                      </span>
                    ) : null}
                    <Link
                      to="/user/$publicProfileId"
                      params={{ publicProfileId: member.publicProfileId }}
                      search={{ role: '' }}
                      className="text-link mt-1 inline-block text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View profile
                    </Link>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={sectionClass}>
          {selectedMember == null ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center dark:bg-muted/10">
              <Users className="text-muted-foreground mb-3 size-10 opacity-50" />
              <h2 className="text-lg font-bold">Family members</h2>
              <p className="text-muted-foreground mt-2 max-w-sm text-sm">
                Select a member on the left. You will see their household details
                here, then add sons, daughters, spouse, and others under that
                member only.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <HouseholdContextBanner
                memberName={selectedMember.name}
                memberMobileNo={selectedMember.mobileNo}
                memberAadharNo={selectedMember.aadharNo}
                familyCount={
                  familyQuery.isLoading ? undefined : familyCount
                }
              />

              <div>
                <h2 className="text-lg font-bold">
                  {selectedMember.name}&apos;s family
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  These people enroll with the same mobile as{' '}
                  <span className="text-foreground font-medium">
                    {selectedMember.name}
                  </span>
                  .
                </p>
              </div>

              {familyQuery.isLoading ? (
                <p className="text-muted-foreground text-sm">
                  Loading family members...
                </p>
              ) : null}

              {familyQuery.isError ? (
                <p className="alert-error-sm">
                  {getErrorMessage(
                    familyQuery.error,
                    'Unable to load family members.',
                  )}
                </p>
              ) : null}

              {removeFamilyMutation.isError ? (
                <p className="alert-error-sm">
                  {getErrorMessage(
                    removeFamilyMutation.error,
                    'Unable to remove the family member.',
                  )}
                </p>
              ) : null}

              {familyQuery.data?.length === 0 && !familyQuery.isLoading ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/15 px-4 py-8 text-center dark:bg-muted/10">
                  <p className="text-muted-foreground text-sm">
                    No family linked to{' '}
                    <span className="text-foreground font-medium">
                      {selectedMember.name}
                    </span>{' '}
                    yet. Use the form below to add the first person.
                  </p>
                </div>
              ) : null}

              <ul className="space-y-3">
                {familyQuery.data?.map((row) => (
                  <li
                    key={row.linkId}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border bg-muted/15 p-4 dark:bg-muted/10"
                  >
                    <FamilyMemberSummary
                      row={row}
                      householdMemberName={selectedMember.name}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      disabled={removeFamilyMutation.isPending}
                      onClick={() => removeFamilyMutation.mutate(row.linkId)}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>

              <div className="border-t border-border pt-6">
                <div className="mb-4 flex items-center gap-2">
                  <UserPlus className="text-primary size-5" aria-hidden />
                  <h3 className="text-base font-semibold">
                    Add family for {selectedMember.name}
                  </h3>
                </div>

                {createFamilyMutation.isSuccess ? (
                  <p className="alert-success-sm mb-4">
                    Family member saved under {selectedMember.name}&apos;s
                    household.
                  </p>
                ) : null}

                <FamilyMemberForm
                  key={`${selectedMember.userId}-${familyFormVersion}`}
                  memberName={selectedMember.name}
                  memberMobileNo={selectedMember.mobileNo}
                  memberAadharNo={selectedMember.aadharNo}
                  isSubmitting={createFamilyMutation.isPending}
                  errorMessage={
                    createFamilyMutation.isError
                      ? getErrorMessage(
                          createFamilyMutation.error,
                          'Unable to add the family member. Please try again.',
                        )
                      : null
                  }
                  onSubmit={(payload) => {
                    createFamilyMutation.reset();
                    createFamilyMutation.mutate(payload);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function FamilyMemberSummary({
  row,
  householdMemberName,
}: {
  row: FamilyMemberRow;
  householdMemberName: string;
}) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-foreground font-semibold">{row.name}</span>
        {row.relationshipLabel ? (
          <span className="bg-primary/15 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium dark:bg-primary/25">
            {row.relationshipLabel}
          </span>
        ) : null}
      </div>
      <p className="text-muted-foreground mt-1 text-xs">
        Linked to member{' '}
        <span className="text-foreground font-medium">{householdMemberName}</span>
      </p>
      <dl className="text-muted-foreground mt-2 grid gap-1 text-xs sm:grid-cols-2">
        <div>
          <span className="text-muted-foreground/80">Aadhar: </span>
          <span className="text-foreground font-medium">
            {formatAadharDisplay(row.aadharNo)}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground/80">Household mobile: </span>
          <span className="text-foreground font-medium">{row.mobileNo}</span>
        </div>
      </dl>
      {row.roleNames.length > 0 ? (
        <p className="text-muted-foreground mt-1 text-xs">
          {row.roleNames.join(', ')}
        </p>
      ) : null}
      {row.publicProfileId ? (
        <Link
          to="/user/$publicProfileId"
          params={{ publicProfileId: row.publicProfileId }}
          search={{ role: '' }}
          className="text-link mt-2 inline-block text-xs"
        >
          View profile
        </Link>
      ) : null}
    </div>
  );
}