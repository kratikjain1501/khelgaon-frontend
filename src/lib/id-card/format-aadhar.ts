/** Masks Aadhar for UI display — only the last 4 digits are shown. */
export function maskAadharDisplay(aadharNo: string) {
  const digits = aadharNo.replace(/\D/g, '');

  if (digits.length < 4) {
    return aadharNo.trim() || '—';
  }

  const lastFour = digits.slice(-4);

  return `XXXX XXXX ${lastFour}`;
}

/** @deprecated Use maskAadharDisplay for all read-only UI. */
export function formatAadharDisplay(aadharNo: string) {
  return maskAadharDisplay(aadharNo);
}