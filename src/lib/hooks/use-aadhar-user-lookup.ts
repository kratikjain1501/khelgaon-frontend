import { useQuery } from '@tanstack/react-query';
import { lookupUserByAadhar } from '@/lib/api/public-user';

export function useAadharUserLookup(
  aadharNo: string,
  enabled: boolean,
  options?: { manual?: boolean },
) {
  const trimmedAadhar = aadharNo.trim();
  const isValidAadhar = /^\d{12}$/.test(trimmedAadhar);
  const shouldAutoFetch = options?.manual ? false : enabled && isValidAadhar;

  return useQuery({
    queryKey: ['user-lookup-by-aadhar', trimmedAadhar],
    queryFn: () => lookupUserByAadhar(trimmedAadhar),
    enabled: shouldAutoFetch,
    staleTime: 60_000,
    retry: 1,
  });
}
