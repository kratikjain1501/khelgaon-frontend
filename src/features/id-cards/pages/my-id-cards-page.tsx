import { useQuery } from '@tanstack/react-query';
import { IdCardPrintHost } from '@/features/id-cards/components/id-card-print';
import { IdCardPrintActions } from '@/features/id-cards/components/id-card-print-actions';
import { KhelgaonIdCard } from '@/features/id-cards/components/khelgaon-id-card';
import { getMyIdCards } from '@/lib/api/id-cards';
import { ApiError } from '@/lib/api/client';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { useAuthStore } from '@/stores/auth.store';

export function MyIdCardsPage() {
  const user = useAuthStore((state) => state.user);

  const cardsQuery = useQuery({
    queryKey: ['my-id-cards', user?.mobileNo],
    queryFn: getMyIdCards,
  });

  return (
    <div className="space-y-6">
      <IdCardPrintHost />

      <div className="print:hidden">
        <MemberPageHero
          title="My ID Cards"
          description={
            <>
              Cards for profiles on{' '}
              <span className="font-semibold text-white">{user?.mobileNo}</span>.
              Use <strong className="font-semibold">Print card</strong> (top right on
              each card) for a single ID printout — only the card appears in print
              preview.
            </>
          }
        />
      </div>

      {cardsQuery.isLoading ? (
        <p className="text-muted-foreground text-sm">Loading your cards…</p>
      ) : null}

      {cardsQuery.isError ? (
        <p className="alert-error">
          {cardsQuery.error instanceof ApiError
            ? cardsQuery.error.message
            : 'Unable to load ID cards.'}
        </p>
      ) : null}

      {cardsQuery.data?.length === 0 ? (
        <EmptyCardsState />
      ) : null}

      {cardsQuery.data && cardsQuery.data.length > 0 ? (
        <div className="mx-auto grid w-full max-w-lg gap-6 sm:grid-cols-1">
          {cardsQuery.data.map((card) => (
            <div key={card.cardKey} className="relative mx-auto w-full">
              <IdCardPrintActions
                card={card}
                className="absolute top-2 right-2 z-10 sm:top-3 sm:right-3"
              />
              <KhelgaonIdCard card={card} className="w-full" />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function EmptyCardsState() {
  return (
    <div className="alert-warning max-w-xl text-sm">
      <p className="font-medium">No ID cards yet</p>
      <p className="text-muted-foreground mt-2">
        Cards appear when your profile has a{' '}
        <strong className="text-foreground">Lifetime Member</strong>,{' '}
        <strong className="text-foreground">Player</strong>, or{' '}
        <strong className="text-foreground">Coach</strong> role. Complete
        enrollment or ask admin to assign the correct role.
      </p>
    </div>
  );
}