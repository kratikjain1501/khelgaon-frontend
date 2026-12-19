import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';

export function MembersManagementPage() {
  const queryClient = useQueryClient();
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [memberForm, setMemberForm] = useState<CreateMemberPayload>({
    aadharNo: '',
    mobileNo: '',
    name: '',
    address: '',
  });
  const [familyForm, setFamilyForm] = useState<CreateFamilyMemberPayload>({
    aadharNo: '',
    mobileNo: '',
    name: '',
    relationshipLabel: 'Son',
    address: '',
  });

  const membersQuery = useQuery({
    queryKey: ['admin-members'],
    queryFn: listMembers,
  });

  const familyQuery = useQuery({
    queryKey: ['admin-member-family', selectedMemberId],
    queryFn: () => listMemberFamily(selectedMemberId!),
    enabled: selectedMemberId != null,
  });

  const createMemberMutation = useMutation({
    mutationFn: () => createMember(memberForm),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-members'] });
    },
  });

  const createFamilyMutation = useMutation({
    mutationFn: () => createFamilyMember(selectedMemberId!, familyForm),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['admin-member-family', selectedMemberId],
      });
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

  return (
    <div className="space-y-10">
      <MembersPageHeader />

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold">Add member</h2>
        <form
          className="mt-4 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            createMemberMutation.mutate();
          }}
        >
          <input
            className="rounded-lg border px-3 py-2 text-sm"
            placeholder="Name"
            required
            value={memberForm.name}
            onChange={(e) =>
              setMemberForm({ ...memberForm, name: e.target.value })
            }
          />
          <input
            className="rounded-lg border px-3 py-2 font-mono text-sm"
            placeholder="Aadhar"
            required
            value={memberForm.aadharNo}
            onChange={(e) =>
              setMemberForm({
                ...memberForm,
                aadharNo: e.target.value.replace(/\D/g, ''),
              })
            }
          />
          <input
            className="rounded-lg border px-3 py-2 text-sm"
            placeholder="Mobile"
            required
            value={memberForm.mobileNo}
            onChange={(e) =>
              setMemberForm({ ...memberForm, mobileNo: e.target.value })
            }
          />
          <input
            className="col-span-full rounded-lg border px-3 py-2 text-sm"
            placeholder="Address"
            required
            value={memberForm.address}
            onChange={(e) =>
              setMemberForm({ ...memberForm, address: e.target.value })
            }
          />
          <Button type="submit" disabled={createMemberMutation.isPending}>
            Create member
          </Button>
        </form>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Members</h2>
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
                  onClick={() => {
                    setSelectedMemberId(member.userId);
                    setFamilyForm((f) => ({
                      ...f,
                      mobileNo: member.mobileNo,
                    }));
                  }}
                >
                  <span className="font-semibold">{member.name}</span>
                  <span className="text-muted-foreground block text-xs">
                    {member.mobileNo} · {formatAadharDisplay(member.aadharNo)}
                  </span>
                  <Link
                    to="/user/$publicProfileId"
                    params={{ publicProfileId: member.publicProfileId }}
                    search={{ role: '' }}
                    className="text-link text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Public profile
                  </Link>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Family members</h2>
          {selectedMemberId == null ? (
            <p className="text-muted-foreground mt-2 text-sm">
              Select a member to manage family.
            </p>
          ) : (
            <>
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
              <form
                className="mt-6 grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  createFamilyMutation.mutate();
                }}
              >
                <p className="text-sm font-medium">Add family under member</p>
                <input
                  className="rounded-lg border px-3 py-2 text-sm"
                  placeholder="Student name"
                  required
                  value={familyForm.name}
                  onChange={(e) =>
                    setFamilyForm({ ...familyForm, name: e.target.value })
                  }
                />
                <input
                  className="rounded-lg border px-3 py-2 font-mono text-sm"
                  placeholder="Aadhar"
                  required
                  value={familyForm.aadharNo}
                  onChange={(e) =>
                    setFamilyForm({
                      ...familyForm,
                      aadharNo: e.target.value.replace(/\D/g, ''),
                    })
                  }
                />
                <input
                  className="rounded-lg border px-3 py-2 text-sm"
                  placeholder="Address"
                  required
                  value={familyForm.address}
                  onChange={(e) =>
                    setFamilyForm({ ...familyForm, address: e.target.value })
                  }
                />
                <Button type="submit" disabled={createFamilyMutation.isPending}>
                  Add family member
                </Button>
              </form>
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
        {formatAadharDisplay(row.aadharNo)} · {row.roleNames.join(', ')}
      </span>
      <Link
        to="/user/$publicProfileId"
        params={{ publicProfileId: row.publicProfileId }}
        search={{ role: '' }}
        className="text-link text-xs"
      >
        Profile
      </Link>
    </div>
  );
}

function MembersPageHeader() {
  return (
    <div>
      <h1 className="ui-page-title">Members & family</h1>
      <p className="text-muted-foreground text-sm">
        Create member accounts and link family students. Each person gets a
        non-guessable public profile URL for ID cards.
      </p>
    </div>
  );
}