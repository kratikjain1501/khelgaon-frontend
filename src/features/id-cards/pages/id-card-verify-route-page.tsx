import { useParams, useSearch } from '@tanstack/react-router';
import { IdCardVerifyPage } from '@/features/id-cards/pages/id-card-verify-page';

export function IdCardVerifyRoutePage() {
  const { userId } = useParams({ from: '/public/card/verify/$userId' });
  const { role } = useSearch({ from: '/public/card/verify/$userId' });

  const parsedUserId = Number(userId);

  if (!role?.trim() || Number.isNaN(parsedUserId)) {
    return (
      <p className="py-8 text-center text-sm text-neutral-600">
        Invalid verification link. Scan the QR code on a valid Khelgaon ID card.
      </p>
    );
  }

  return <IdCardVerifyPage userId={parsedUserId} role={role} />;
}