import { useEffect } from 'react';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { verifyIdCard } from '@/lib/api/id-cards';

/**
 * Legacy QR links (/card/verify/:userId) redirect to the public profile URL.
 */
export function IdCardVerifyRoutePage() {
  const navigate = useNavigate();
  const { userId } = useParams({ from: '/public/card/verify/$userId' });
  const { role } = useSearch({ from: '/public/card/verify/$userId' });

  const parsedUserId = Number(userId);
  const roleParam = role?.trim() ?? '';

  const verifyQuery = useQuery({
    queryKey: ['legacy-id-card-redirect', parsedUserId, roleParam],
    queryFn: () => verifyIdCard(parsedUserId, roleParam),
    enabled: Boolean(roleParam) && !Number.isNaN(parsedUserId),
    retry: false,
  });

  useEffect(() => {
    if (!verifyQuery.data?.publicProfileId) {
      return;
    }

    void navigate({
      to: '/user/$publicProfileId',
      params: { publicProfileId: verifyQuery.data.publicProfileId },
      search: roleParam ? { role: roleParam } : { role: '' },
      replace: true,
    });
  }, [navigate, roleParam, verifyQuery.data?.publicProfileId]);

  if (!roleParam || Number.isNaN(parsedUserId)) {
    return (
      <p className="py-8 text-center text-sm text-neutral-600">
        Invalid verification link. Scan the QR code on a valid Khelgaon ID card.
      </p>
    );
  }

  if (verifyQuery.isLoading) {
    return (
      <p className="py-8 text-center text-sm text-neutral-600">
        Opening profile…
      </p>
    );
  }

  if (verifyQuery.isError) {
    return (
      <p className="py-8 text-center text-sm text-red-700">
        This ID card link could not be verified.
      </p>
    );
  }

  return (
    <p className="py-8 text-center text-sm text-neutral-600">Redirecting…</p>
  );
}