import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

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
          Register Khelgaon members and add their family members. Only a member
          can have family members, and only the member and their family get the
          member discount on enrollment.
        </p>
      </div>

      <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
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

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">Members</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Select a member to view or add their family members.
          </p>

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
            {membersQuery.data?.map((member) => (
              <li key={member.userId}>
                <button
                  type="button"
                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                    selectedMemberId === member.userId
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-neutral-50'
                  }`}
                  onClick={() => selectMember(member.userId)}
                >
                  <span className="font-semibold">{member.name}</span>
                  <span className="text-muted-foreground block text-xs">
                    Mobile: {member.mobileNo} · Aadhar:{' '}
                    {formatAadharDisplay(member.aadharNo)}
                  </span>
                  <Link
                    to="/user/$publicProfileId"
                    params={{ publicProfileId: member.publicProfileId }}
                    search={{ role: '' }}
                    className="text-link text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View profile
                  </Link>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">
            {selectedMember
              ? `Family of ${selectedMember.name}`
              : 'Family Members'}
          </h2>
          {selectedMember == null ? (
            <p className="text-muted-foreground mt-2 text-sm">
              Select a member from the list to manage their family.
            </p>
          ) : (
            <>
              {familyQuery.isLoading ? (
                <p className="text-muted-foreground mt-4 text-sm">
                  Loading family members...
                </p>
              ) : null}

              {familyQuery.data?.length === 0 ? (
                <p className="text-muted-foreground mt-4 text-sm">
                  No family members added for this member yet.
                </p>
              ) : null}

              {removeFamilyMutation.isError ? (
                <p className="alert-error-sm mt-4">
                  {getErrorMessage(
                    removeFamilyMutation.error,
                    'Unable to remove the family member.',
                  )}
                </p>
              ) : null}

              <ul className="mt-4 space-y-3">
                {familyQuery.data?.map((row) => (
                  <li
                    key={row.linkId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
                  >
                    <FamilyMemberSummary row={row} />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={removeFamilyMutation.isPending}
                      onClick={() => removeFamilyMutation.mutate(row.linkId)}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t pt-6">
                <h3 className="mb-4 text-base font-semibold">
                  Add a Family Member
                </h3>
                <FamilyMemberForm
                  key={`${selectedMember.userId}-${familyFormVersion}`}
                  memberMobileNo={selectedMember.mobileNo}
                  isSubmitting={createFamilyMutation.isPending}
                  errorMessage={
                    createFamilyMutation.isError
                      ? getErrorMessage(
                          createFamilyMutation.error,
                          'Unable to add the family member. Please try again.',
                        )
                      : null
                  }
                  onSubmit={(payload) => createFamilyMutation.mutate(payload)}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function FamilyMemberSummary({ row }: { row: FamilyMemberRow }) {
  return (
    <div>
      <span className="font-medium">{row.name}</span>
      {row.relationshipLabel ? ` (${row.relationshipLabel})` : ''}
      <span className="text-muted-foreground block text-xs">
        Aadhar: {formatAadharDisplay(row.aadharNo)} · Mobile: {row.mobileNo}
      </span>
      <span className="text-muted-foreground block text-xs">
        {row.roleNames.join(', ')}
      </span>
      {row.publicProfileId ? (
        <Link
          to="/user/$publicProfileId"
          params={{ publicProfileId: row.publicProfileId }}
          search={{ role: '' }}
          className="text-link text-xs"
        >
          View profile
        </Link>
      ) : null}
    </div>
  );
}
