/** Display label for ID cards & profiles (backend `ID_CARD_ROLE_LABELS`). */
export function displayIdCardRoleLabel(roleLabel: string) {
  if (roleLabel === 'Member') {
    return 'Lifetime Member';
  }

  if (roleLabel === 'Student') {
    return 'Player';
  }

  return roleLabel;
}

export function displayIdCardTitle(cardTitle: string) {
  return cardTitle
    .replace(/\bStudent\b/, 'Player')
    .replace(/\bMember\b/, 'Lifetime Member');
}