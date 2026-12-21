import { Link, useSearch } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { PageBanner } from '@/features/public/components/page-banner';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { PAYMENT_SESSION } from '@/lib/payment/session-keys';

type PaymentCheckoutSearch = {
  orderId?: string;
};

/** Legacy URL: if session still has a bank URL, redirect immediately (no countdown). */
export function PaymentCheckoutPage() {
  const search = useSearch({ strict: false }) as PaymentCheckoutSearch;
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    const url = sessionStorage.getItem(PAYMENT_SESSION.paymentUrl);
    if (url) {
      setHasSession(true);
      window.location.replace(url);
      return;
    }

    setHasSession(false);
  }, [search.orderId]);

  if (hasSession === null || hasSession) {
    return (
      <>
        <PageBanner
          title="Secure payment"
          subtitle="Redirecting you to HDFC SmartGateway…"
        />
        <PageContainer width="prose" className="py-12">
          <p className="flex items-center gap-2 text-sm text-neutral-600">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Opening bank payment page…
          </p>
        </PageContainer>
      </>
    );
  }

  return (
    <>
      <PageBanner
        title="Payment"
        subtitle="No active payment session was found."
      />
      <PageContainer width="prose" className="py-12">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-neutral-700">
            Start again from enrollment or booking to pay securely.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/enroll" search={{ sportId: undefined }}>
                Go to enrollment
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/bookings" search={{ sportId: undefined }}>
                Go to booking
              </Link>
            </Button>
          </div>
        </div>
      </PageContainer>
    </>
  );
}