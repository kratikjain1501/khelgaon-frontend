import { useQuery } from '@tanstack/react-query';
import { KhelgaonIdCard } from '@/features/id-cards/components/khelgaon-id-card';
import { getMyIdCards } from '@/lib/api/id-cards';
import { ApiError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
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
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <h1 className="ui-page-title">My ID Cards</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Digital membership cards for{' '}
            <span className="font-semibold text-neutral-800">
              {user?.mobileNo}
            </span>
            . One card per eligible role (Member, Student, Family Member).
          </p>
        </div>
        {cardsQuery.data && cardsQuery.data.length > 0 ? (
          <Button type="button" variant="outline" onClick={handlePrint}>
            Print cards
          </Button>
        ) : null}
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