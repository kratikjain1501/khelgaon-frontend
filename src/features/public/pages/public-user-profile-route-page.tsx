import { useParams, useSearch } from '@tanstack/react-router';
import { PublicUserProfilePage } from '@/features/public/pages/public-user-profile-page';

export function PublicUserProfileRoutePage() {
  const { publicProfileId } = useParams({ from: '/public/user/$publicProfileId' });
  const { role } = useSearch({ from: '/public/user/$publicProfileId' });

  return (
    <PublicUserProfilePage
      publicProfileId={publicProfileId}
      highlightRole={role || undefined}
    />
  );
}