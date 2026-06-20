import type { PublicUserProfile } from '@/lib/api/public-user';

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-sm text-foreground">{value?.trim() ? value : '—'}</p>
    </div>
  );
}

type ExistingUserDetailsPanelProps = {
  profile: PublicUserProfile;
};

export function ExistingUserDetailsPanel({
  profile,
}: ExistingUserDetailsPanelProps) {
  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted p-4">
      <p className="text-sm font-medium text-foreground">
        Existing user details (read only)
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <ReadOnlyField label="Name" value={profile.name} />
        <ReadOnlyField label="Mobile Number" value={profile.mobileNo} />
        <ReadOnlyField label="Father's Name" value={profile.fatherName} />
        <ReadOnlyField label="Blood Group" value={profile.bloodGroup} />
        <ReadOnlyField label="Pincode" value={profile.pincode} />
        <ReadOnlyField label="Date of Birth" value={profile.dateOfBirth} />
        <ReadOnlyField
          label="Emergency Number"
          value={profile.emergencyNumber}
        />
        <ReadOnlyField label="Occupation" value={profile.occupation} />
      </div>
      <ReadOnlyField
        label="Correspondence Address"
        value={profile.correspondenceAddress}
      />
      <ReadOnlyField
        label="Permanent Address"
        value={profile.permanentAddress}
      />
    </div>
  );
}
