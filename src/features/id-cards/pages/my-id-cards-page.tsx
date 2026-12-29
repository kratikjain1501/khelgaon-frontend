import { useQuery } from '@tanstack/react-query';
import { IdCardQrPrintHost } from '@/features/id-cards/components/id-card-qr-print';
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

  const handlePrintAll = () => {
    delete document.body.dataset.printQr;
    window.print();
  };

  return (
    <div className="space-y-6">
      <IdCardQrPrintHost />

      <div className="print:hidden">
        <MemberPageHero
          title="My ID Cards"
          description={
            <>
              Lifetime member, student, and coach cards for profiles on{' '}
              <span className="font-semibold text-white">{user?.mobileNo}</span>.
              Use <strong className="font-semibold">Print QR</strong> on a card to
              print only the scanner code.
            </>
          }
          actions={
            cardsQuery.data && cardsQuery.data.length > 0 ? (
              <Button
                type="button"
                variant="secondary"
                className="border-0 bg-white/95 text-emerald-900 hover:bg-white"
                onClick={handlePrintAll}
              >
                Print all cards
              </Button>
            ) : null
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
        <div className="mx-auto grid w-full max-w-4xl gap-6 print:grid-cols-1 print:gap-6 sm:grid-cols-1">
          {cardsQuery.data.map((card) => (
            <KhelgaonIdCard
              key={card.cardKey}
              card={card}
              showQrPrintAction
              className="mx-auto w-full"
            />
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