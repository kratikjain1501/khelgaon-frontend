/** Mirrors backend `ID_CARD_ROLE_LABELS` for QR `?role=` (role name) highlighting. */
export const ID_CARD_ROLE_LABELS: Record<string, string> = {
  Member: 'Member',
  Student: 'Student',
  Staff: 'Staff',
  'Super Admin': 'Admin',
};

export function idCardHighlightLabel(roleNameOrLabel?: string) {
  if (!roleNameOrLabel?.trim()) {
    return undefined;
  }

  const trimmed = roleNameOrLabel.trim();

  return ID_CARD_ROLE_LABELS[trimmed] ?? trimmed;
}