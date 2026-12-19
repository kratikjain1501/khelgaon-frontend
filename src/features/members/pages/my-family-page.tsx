import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createMyFamilyMember,
  listMyFamily,
  removeFamilyMember,
  type CreateFamilyMemberPayload,
} from '@/lib/api/members';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import { useState } from 'react';

export function MyFamilyPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateFamilyMemberPayload>({
    aadharNo: '',
    mobileNo: user?.mobileNo ?? '',
    name: '',
    fatherName: '',
    relationshipLabel: 'Son',
    address: '',
  });

  const familyQuery = useQuery({
    queryKey: ['my-family'],
    queryFn: listMyFamily,
    enabled: Boolean(user),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateFamilyMemberPayload) => createMyFamilyMember(payload),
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

  return (
    <div className="space-y-8">
      <MemberPageHero
        title="My Family"
        description="Add students under your household mobile (unique Aadhar per person). Same contact number can enroll multiple children."
        actions={
          <Button
            type="button"
            variant="secondary"
            className="border-0 bg-white/95 text-emerald-900 hover:bg-white"
            onClick={() => setShowForm((value) => !value)}
          >
            {showForm ? 'Cancel' : 'Add family member'}
          </Button>
        }
      />

      {showForm ? (
        <form
          className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm"
          onSubmit={(event) => {
            event.preventDefault();
            createMutation.mutate(form);
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              Name
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="text-sm">
              Aadhar (12 digits)
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 font-mono"
                required
                pattern="\d{12}"
                value={form.aadharNo}
                onChange={(e) =>
                  setForm({ ...form, aadharNo: e.target.value.replace(/\D/g, '') })
                }
              />
            </label>
            <label className="text-sm">
              Relation
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2"
                value={form.relationshipLabel}
                onChange={(e) =>
                  setForm({ ...form, relationshipLabel: e.target.value })
                }
              />
            </label>
            <label className="text-sm">
              Contact mobile
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2"
                required
                pattern="\d{10}"
                value={form.mobileNo}
                onChange={(e) => setForm({ ...form, mobileNo: e.target.value })}
              />
            </label>
            <label className="col-span-full text-sm">
              Address
              <textarea
                className="mt-1 w-full rounded-lg border px-3 py-2"
                required
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </label>
          </div>
          <Button type="submit" disabled={createMutation.isPending}>
            Save family member
          </Button>
        </form>
      ) : null}

      {familyQuery.data?.length === 0 ? (
        <p className="text-muted-foreground text-sm">No family members linked yet.</p>
      ) : null}

      {familyQuery.data?.map((row) => (
        <article
          key={row.linkId}
          className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-bold">{row.name}</h2>
            <p className="text-sm text-neutral-600">
              {row.relationshipLabel ?? 'Family'} · Aadhar{' '}
              {formatAadharDisplay(row.aadharNo)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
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
              className="text-link mt-2 inline-block text-sm"
            >
              Public profile / QR
            </Link>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={removeMutation.isPending}
            onClick={() => removeMutation.mutate(row.linkId)}
          >
            Remove link
          </Button>
        </article>
      ))}
    </div>
  );
}