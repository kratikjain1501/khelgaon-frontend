import { Link, useSearch } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
import { PageBanner } from '@/features/public/components/page-banner';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { PAYMENT_SESSION } from '@/lib/payment/session-keys';

type PaymentCheckoutSearch = {
  orderId?: string;
};

const REDIRECT_SECONDS = 4;

export function PaymentCheckoutPage() {
  const search = useSearch({ strict: false }) as PaymentCheckoutSearch;
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [amount, setAmount] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [context, setContext] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const url = sessionStorage.getItem(PAYMENT_SESSION.paymentUrl);
    const storedAmount = sessionStorage.getItem(PAYMENT_SESSION.amount);
    const storedOrderId =
      search.orderId?.trim() ??
      sessionStorage.getItem(PAYMENT_SESSION.orderId);
    const storedContext = sessionStorage.getItem(PAYMENT_SESSION.context);

    setPaymentUrl(url);
    setAmount(storedAmount);
    setOrderId(storedOrderId);
    setContext(storedContext);
  }, [search.orderId]);

  useEffect(() => {
    if (!paymentUrl) {
      return;
    }

    if (secondsLeft <= 0) {
      setRedirecting(true);
      window.location.assign(paymentUrl);
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((value) => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [paymentUrl, secondsLeft]);

  const proceedNow = () => {
    if (paymentUrl && !redirecting) {
      setRedirecting(true);
      window.location.assign(paymentUrl);
    }
  };

  if (!paymentUrl) {
    return (
      <>
        <PageBanner
          title="Payment"
          subtitle="No active payment session was found."
        />
        <PageContainer width="prose" className="py-12">
          <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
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

  return (
    <>
      <PageBanner
        title="Secure payment"
        subtitle="You are on Khelgaon — you will complete card / UPI on HDFC SmartGateway (bank-hosted page)."
      />
      <PageContainer width="prose" className="py-10">
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="size-6" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-neutral-900">
                Redirecting to payment
              </h2>
              <p className="mt-2 text-sm text-neutral-600">
                Card and UPI details are entered only on the encrypted HDFC
                payment page — not on this website. That is the standard and
                PCI-compliant way banks allow online payments.
              </p>
            </div>
          </div>

          <dl className="mt-8 grid gap-3 rounded-lg bg-neutral-50 p-4 text-sm">
            {amount ? (
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600">Amount</dt>
                <dd className="font-semibold text-neutral-900">₹ {amount}</dd>
              </div>
            ) : null}
            {orderId ? (
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600">Order reference</dt>
                <dd className="font-mono text-xs text-neutral-900">{orderId}</dd>
              </div>
            ) : null}
            {context ? (
              <div className="flex justify-between gap-4">
                <dt className="text-neutral-600">For</dt>
                <dd className="capitalize text-neutral-900">{context}</dd>
              </div>
            ) : null}
          </dl>

          <RedirectProgressBar secondsLeft={secondsLeft} total={REDIRECT_SECONDS} />

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="button"
              onClick={proceedNow}
              className="gap-2"
              disabled={redirecting}
            >
              <Lock className="size-4" aria-hidden />
              Continue to payment now
            </Button>
            <p className="text-xs text-neutral-500">
              Auto redirect in {secondsLeft}s
            </p>
          </div>
        </div>
      </PageContainer>
    </>
  );
}

function RedirectProgressBar({
  secondsLeft,
  total,
}: {
  secondsLeft: number;
  total: number;
}) {
  const progress = ((total - secondsLeft) / total) * 100;

  return (
    <div className="mt-6" aria-live="polite">
      <div className="flex items-center gap-2 text-sm text-neutral-600">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Preparing secure payment page…
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-primary transition-all duration-1000 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}