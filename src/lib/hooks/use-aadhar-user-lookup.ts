import { useQuery } from '@tanstack/react-query';
import { lookupUserByAadhar } from '@/lib/api/public-user';
import { isValidAadharNo } from '@/lib/validation/identity';

export function useAadharUserLookup(
  aadharNo: string,
  verificationToken: string | null,
  purpose: 'enrollment' | 'booking',
  enabled: boolean,
  options?: { manual?: boolean },
) {
  const trimmedAadhar = aadharNo.trim();
  const isValidAadhar = isValidAadharNo(trimmedAadhar);
  const hasToken = Boolean(verificationToken?.trim());
  const shouldAutoFetch =
    options?.manual === true
      ? false
      : enabled && isValidAadhar && hasToken;

  return useQuery({
    queryKey: [
      'user-lookup-by-aadhar',
      trimmedAadhar,
      purpose,
      verificationToken,
    ],
    queryFn: () =>
      lookupUserByAadhar(
        trimmedAadhar,
        verificationToken!.trim(),
        purpose,
      ),
    enabled: shouldAutoFetch,
    staleTime: 60_000,
    retry: 1,
  });
}