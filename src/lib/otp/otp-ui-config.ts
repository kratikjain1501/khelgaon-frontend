/** OTP input length — fixed 4 digits (MSG91 + UAT fixed code). */
export function getOtpInputLength() {
  return 4;
}

export function getUatFixedOtpHint() {
  const hint = import.meta.env.VITE_OTP_FIXED_CODE?.trim();
  if (hint) {
    return hint;
  }

  return import.meta.env.VITE_UAT_TEST_LOGIN === 'true' ? '1234' : null;
}