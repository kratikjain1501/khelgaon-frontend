import { useQuery } from '@tanstack/react-query';
import { KhelgaonIdCard } from '@/features/id-cards/components/khelgaon-id-card';
import { getMyIdCards } from '@/lib/api/id-cards';
import { ApiError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { useAuthStore } from '@/stores/auth.store';

export function MyIdCardsPage() {
  const user = useAuthStore((state) => state.user);

  const cardsQuery = useQuery({
    queryKey: ['my-id-cards', user?.mobileNo],
    queryFn: getMyIdCards,
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <MemberPageHero
          title="My ID Cards"
          description={
            <>
              Membership cards for students linked to{' '}
              <span className="font-semibold text-white">{user?.mobileNo}</span>.
            </>
          }
          actions={
            cardsQuery.data && cardsQuery.data.length > 0 ? (
              <Button
                type="button"
                variant="secondary"
                className="border-0 bg-white/95 text-emerald-900 hover:bg-white"
                onClick={handlePrint}
              >
                Print cards
              </Button>
            ) : null
          }
        />
      </div>

      {cardsQuery.isLoading ? (
        <p className="text-sm text-neutral-600">Loading your cards…</p>
      ) : null}

      {cardsQuery.isError ? (
        <p className="alert-error">
          {cardsQuery.error instanceof ApiError
            ? cardsQuery.error.message
            : 'Unable to load ID cards.'}
        </p>
      ) : null}

      {cardsQuery.data?.length === 0 ? (
        <div className="alert-warning max-w-xl text-sm">
          <p className="font-medium">No ID cards yet</p>
          <p className="mt-2 text-neutral-700">
            Cards appear when your profile has a <strong>Member</strong>,{' '}
            <strong>Student</strong>, or <strong>Member Family Member</strong>{' '}
            role. Complete enrollment or ask admin to assign the correct role.
          </p>
        </div>
      ) : null}

      {cardsQuery.data && cardsQuery.data.length > 0 ? (
        <div className="grid gap-8 justify-items-center print:grid-cols-1 print:gap-6 lg:grid-cols-2 lg:justify-items-stretch xl:grid-cols-2">
          {cardsQuery.data.map((card) => (
            <KhelgaonIdCard key={card.cardKey} card={card} />
          ))}
        </div>
      ) : null}
    </div>
  );
}