export function formatAadharDisplay(aadharNo: string) {
  const digits = aadharNo.replace(/\D/g, '');

  if (digits.length !== 12) {
    return aadharNo.trim() || '—';
  }

  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
}