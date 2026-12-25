import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { confirmHdfcPayment } from '@/lib/api/payments';
import { completeBookingAfterPayment } from '@/lib/api/booking/bookings';
import { completeEnrollmentAfterPayment } from '@/lib/api/enrollment';
import { ApiError } from '@/lib/api/client';
import { PageBanner } from '@/features/public/components/page-banner';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  PAYMENT_SESSION,
  type PaymentContext,
} from '@/lib/payment/session-keys';
import {
  clearPaymentReturnSnapshot,
  readPaymentReturnParamsFromWindow,
  readPaymentReturnSnapshot,
} from '@/lib/payment/return-context';
import { useAuthStore } from '@/stores/auth.store';
import { getPostLoginRoute } from '@/lib/auth/permissions';

type PaymentReturnSearch = {
  orderId?: string;
  order_id?: string;
  mobileNo?: string;
};

export type PaymentUiStatus =
  | 'loading'
  | 'paid'
  | 'pending'
  | 'failed'
  | 'error';

const PENDING_POLL_INITIAL_MS = 3000;
const PENDING_POLL_MAX_MS = 12000;
const PENDING_POLL_MAX_DURATION_MS = 2 * 60 * 1000;
const DASHBOARD_REDIRECT_MS = 2500;

const FAILED_GATEWAY_STATUSES = new Set([
  'DECLINED',
  'JUSPAY_DECLINED',
  'AUTHORIZATION_FAILED',
  'AUTHENTICATION_FAILED',
  'FAILED',
  'PAYMENT_DECLINED',
  'PAYMENT_FAILED',
  'VOIDED',
]);

function isFailedGatewayStatus(gatewayStatus: string | null | undefined) {
  const normalized = gatewayStatus?.trim().toUpperCase() ?? '';
  return normalized.length > 0 && FAILED_GATEWAY_STATUSES.has(normalized);
}

export function PaymentReturnPage() {
  const params = useParams({ strict: false }) as { orderId?: string };
  const search = useSearch({ strict: false }) as PaymentReturnSearch;
  const searchRef = useRef(search);
  searchRef.current = search;
  const verifyInFlightRef = useRef(false);
  const verifyGenerationRef = useRef(0);
  const pendingPollStartedAtRef = useRef<number | null>(null);
  const pendingPollDelayRef = useRef(PENDING_POLL_INITIAL_MS);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [status, setStatus] = useState<PaymentUiStatus>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [gatewayStatus, setGatewayStatus] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<number | null>(null);
  const [context, setContext] = useState<PaymentContext | null>(null);
  const [paidAmount, setPaidAmount] = useState<string | null>(null);
  const [txnId, setTxnId] = useState<string | null>(null);
  const [redirectNotice, setRedirectNotice] = useState<string | null>(null);

  const verify = useCallback(async () => {
    if (verifyInFlightRef.current) {
      return;
    }

    verifyInFlightRef.current = true;
    const generation = ++verifyGenerationRef.current;

    const isStale = () => generation !== verifyGenerationRef.current;

    const routeSearch = searchRef.current;
    const urlParams = readPaymentReturnParamsFromWindow();
    const snapshot = readPaymentReturnSnapshot();

    const resolvedOrderId = (
      params.orderId ??
      routeSearch.orderId ??
      routeSearch.order_id ??
      urlParams.orderId ??
      sessionStorage.getItem(PAYMENT_SESSION.orderId) ??
      snapshot?.orderId
    )?.trim();

    if (!resolvedOrderId) {
      if (!isStale()) {
        setStatus('error');
        setMessage('Payment reference was not found in the return URL.');
      }
      verifyInFlightRef.current = false;
      return;
    }

    if (!isStale()) {
      setOrderId(resolvedOrderId);
    }

    const mobileNo = (
      routeSearch.mobileNo?.trim() ??
      urlParams.mobileNo ??
      sessionStorage.getItem(PAYMENT_SESSION.mobile)?.trim() ??
      snapshot?.mobileNo
    )?.trim();

    if (mobileNo) {
      sessionStorage.setItem(PAYMENT_SESSION.mobile, mobileNo);
    }
    sessionStorage.setItem(PAYMENT_SESSION.orderId, resolvedOrderId);

    if (!mobileNo) {
      if (!isStale()) {
        setStatus('error');
        setMessage(
          'We need the mobile number used at checkout to verify payment. Open the link from the same browser session, or sign in and try again.',
        );
      }
      verifyInFlightRef.current = false;
      return;
    }

    try {
      if (!isStale()) {
        setStatus((current) => (current === 'pending' ? 'pending' : 'loading'));
      }

      const result = await confirmHdfcPayment({
        orderId: resolvedOrderId,
        mobileNo,
      });

      if (isStale()) {
        return;
      }

      setGatewayStatus(result.gatewayStatus);
      setPaidAmount(
        result.amount ??
          sessionStorage.getItem(PAYMENT_SESSION.amount) ??
          null,
      );
      setTxnId(result.txnId ?? null);

      if (result.amountMismatch) {
        setStatus('error');
        setMessage(
          'The amount paid does not match our records. The payment was not marked successful. Contact support with your order reference.',
        );
        return;
      }

      if (result.paymentStatus === 'Refunded') {
        setStatus('failed');
        setMessage(
          'The bank auto-refunded this payment. If money was debited, it will return to your account as per bank timelines.',
        );
        return;
      }

      if (
        isFailedGatewayStatus(result.gatewayStatus) ||
        result.paymentStatus === 'Failed'
      ) {
        setStatus('failed');
        setMessage(
          'Your payment was declined by the bank. No enrollment or booking was confirmed. If money was deducted, it will be refunded automatically.',
        );
        return;
      }

      if (result.paymentStatus !== 'Paid') {
        setStatus('pending');
        if (pendingPollStartedAtRef.current == null) {
          pendingPollStartedAtRef.current = Date.now();
        }
        setMessage(
          'Payment is still being confirmed by the bank. Do not pay again for the same enrollment or booking — this page will refresh automatically.',
        );
        return;
      }

      const enrollmentCheckoutToken = sessionStorage.getItem(
        PAYMENT_SESSION.enrollmentCheckoutToken,
      );
      const bookingCheckoutToken = sessionStorage.getItem(
        PAYMENT_SESSION.bookingCheckoutToken,
      );
      const storedPaymentContext = sessionStorage.getItem(
        PAYMENT_SESSION.context,
      ) as PaymentContext | null;
      const paymentContext: PaymentContext | null =
        result.context ??
        result.checkoutContext ??
        storedPaymentContext ??
        snapshot?.context ??
        null;

      if (paymentContext === 'enrollment' || enrollmentCheckoutToken) {
        const enrollmentRefId = result.referenceId;
        const serverFulfilled =
          result.fulfillmentCompleted &&
          enrollmentRefId != null &&
          (result.context === 'enrollment' || result.checkoutContext === 'enrollment');

        if (serverFulfilled && enrollmentRefId != null) {
          setReferenceId(enrollmentRefId);
          setContext('enrollment');
          setStatus('paid');
          setMessage(successMessage('enrollment', enrollmentRefId));
        }

        if (serverFulfilled && enrollmentRefId != null) {
          clearPaymentSession();
          clearPaymentReturnSnapshot();
          return;
        }

        const recoveryMobile =
          mobileNo ||
          sessionStorage.getItem(PAYMENT_SESSION.mobile)?.trim() ||
          snapshot?.mobileNo?.trim();

        if (
          result.paymentStatus === 'Paid' &&
          !enrollmentCheckoutToken?.trim() &&
          !recoveryMobile
        ) {
          setStatus('error');
          setMessage(
            'Payment succeeded. Use the same browser you paid from, or contact support with your order reference so we can link enrollment without charging again.',
          );
          return;
        }

        if (result.paymentStatus !== 'Paid') {
          return;
        }

        try {
          const storedPhotoUrl =
            sessionStorage.getItem(PAYMENT_SESSION.enrollmentPhotoUrl)?.trim() ||
            undefined;

          const completed = await completeEnrollmentAfterPayment({
            orderId: resolvedOrderId,
            ...(enrollmentCheckoutToken?.trim()
              ? { checkoutToken: enrollmentCheckoutToken.trim() }
              : {}),
            ...(recoveryMobile ? { mobileNo: recoveryMobile } : {}),
            ...(storedPhotoUrl ? { photoUrl: storedPhotoUrl } : {}),
          });

          if (isStale()) {
            return;
          }

          if (completed.user) {
            login(completed.user);
            const nextRoute = getPostLoginRoute(completed.user);
            setRedirectNotice('You are signed in. Taking you to your account…');
            window.setTimeout(() => {
              void navigate({ to: nextRoute });
            }, DASHBOARD_REDIRECT_MS);
          }

          clearPaymentSession();
          clearPaymentReturnSnapshot();
          setReferenceId(completed.enrollment.enrollmentId);
          setContext('enrollment');
          setStatus('paid');
          setMessage(
            successMessage('enrollment', completed.enrollment.enrollmentId),
          );
        } catch (completeError) {
          if (serverFulfilled && enrollmentRefId != null) {
            clearPaymentSession();
            clearPaymentReturnSnapshot();
            return;
          }

          if (result.paymentStatus === 'Paid') {
            const detail =
              completeError instanceof ApiError
                ? completeError.message
                : null;
            setStatus('pending');
            setMessage(
              detail
                ? `Payment was successful. Enrollment save will retry automatically (${detail}). Do not pay again — keep this order reference.`
                : 'Payment was successful. Enrollment save will retry automatically. Do not pay again — keep this order reference.',
            );
            return;
          }

          throw completeError;
        }

        return;
      }

      if (paymentContext === 'booking' || bookingCheckoutToken) {
        const bookingRefId = result.referenceId;
        const serverFulfilled =
          result.fulfillmentCompleted &&
          bookingRefId != null &&
          (result.context === 'booking' || result.checkoutContext === 'booking');

        if (serverFulfilled && bookingRefId != null) {
          setReferenceId(bookingRefId);
          setContext('booking');
          setStatus('paid');
          setMessage(successMessage('booking', bookingRefId));
        }

        try {
          const completed = await completeBookingAfterPayment({
            orderId: resolvedOrderId,
            ...(bookingCheckoutToken
              ? { checkoutToken: bookingCheckoutToken }
              : {}),
          });

          if (isStale()) {
            return;
          }

          clearPaymentSession();
          clearPaymentReturnSnapshot();
          setReferenceId(completed.booking.bookingId);
          setContext('booking');
          setStatus('paid');
          setMessage(successMessage('booking', completed.booking.bookingId));
        } catch (completeError) {
          if (serverFulfilled && bookingRefId != null) {
            clearPaymentSession();
            clearPaymentReturnSnapshot();
            return;
          }

          throw completeError;
        }

        return;
      }

      setReferenceId(result.referenceId);
      setContext(result.context);
      setStatus('paid');
      setMessage('Payment completed successfully.');
    } catch (error) {
      if (!isStale()) {
        setStatus('error');
        setMessage(
          error instanceof ApiError
            ? error.message
            : 'Unable to verify payment status. Please try again.',
        );
      }
    } finally {
      verifyInFlightRef.current = false;
    }
  }, [login, navigate, params.orderId]);

  useEffect(() => {
    void verify();
  }, [verify]);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void verify();
      }
    };

    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [verify]);

  useEffect(() => {
    if (status !== 'pending') {
      pendingPollStartedAtRef.current = null;
      pendingPollDelayRef.current = PENDING_POLL_INITIAL_MS;
      return;
    }

    if (pendingPollStartedAtRef.current == null) {
      pendingPollStartedAtRef.current = Date.now();
    }

    const timeout = window.setTimeout(() => {
      const started = pendingPollStartedAtRef.current ?? Date.now();
      if (Date.now() - started > PENDING_POLL_MAX_DURATION_MS) {
        setMessage(
          'Still processing with the bank. We will update your enrollment or booking when confirmed — check My Enrollments / My Bookings later or contact support with your order reference.',
        );
        return;
      }

      pendingPollDelayRef.current = Math.min(
        pendingPollDelayRef.current * 1.4,
        PENDING_POLL_MAX_MS,
      );
      void verify();
    }, pendingPollDelayRef.current);

    return () => window.clearTimeout(timeout);
  }, [status, verify]);

  const storedContext = sessionStorage.getItem(
    PAYMENT_SESSION.context,
  ) as PaymentContext | null;
  const snapshotContext = readPaymentReturnSnapshot()?.context;
  const retryPath =
    context === 'booking' ||
    storedContext === 'booking' ||
    snapshotContext === 'booking'
      ? '/my-bookings'
      : '/enroll';

  return (
    <>
      <PageBanner
        title="Payment status"
        subtitle="We verify your payment securely with HDFC before saving enrollment or booking."
      />
      <PageContainer width="prose" className="py-10">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8">
          <StatusHeader status={status} />

          {status === 'loading' ? (
            <p className="mt-6 flex items-center gap-2 text-sm text-neutral-600">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Verifying payment with the bank…
            </p>
          ) : null}

          {message ? (
            <p
              className={`mt-6 text-sm leading-relaxed ${
                status === 'paid'
                  ? 'text-green-800'
                  : status === 'failed' || status === 'error'
                    ? 'text-destructive'
                    : 'text-neutral-700'
              }`}
            >
              {message}
            </p>
          ) : null}

          {redirectNotice && status === 'paid' ? (
            <p className="mt-3 text-sm text-green-700">{redirectNotice}</p>
          ) : null}

          {orderId ? (
            <div className="mt-6 rounded-lg border border-neutral-100 bg-neutral-50 px-4 py-3 text-sm">
              <p className="text-neutral-500">Order reference</p>
              <p className="mt-1 font-mono text-xs text-neutral-900 break-all">
                {orderId}
              </p>
              {paidAmount ? (
                <p className="mt-2 text-xs text-neutral-600">
                  Amount: <span className="font-medium">₹ {paidAmount}</span>
                </p>
              ) : null}
              {txnId ? (
                <p className="mt-1 text-xs text-neutral-600">
                  Transaction ID:{' '}
                  <span className="font-mono break-all">{txnId}</span>
                </p>
              ) : null}
              {gatewayStatus ? (
                <p className="mt-2 text-xs text-neutral-600">
                  Bank status:{' '}
                  <span className="font-medium uppercase">{gatewayStatus}</span>
                </p>
              ) : null}
            </div>
          ) : null}

          {status === 'paid' && referenceId != null && context ? (
            <div className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
              <p className="font-medium">
                {context === 'enrollment' ? 'Enrollment' : 'Booking'} ID
              </p>
              <p className="mt-1 text-lg font-bold">#{referenceId}</p>
            </div>
          ) : null}

          <PaymentReturnActions
            status={status}
            retryPath={retryPath}
            context={context}
            onRefresh={() => void verify()}
          />
        </div>
      </PageContainer>
    </>
  );
}

function clearPaymentSession() {
  sessionStorage.removeItem(PAYMENT_SESSION.enrollmentCheckoutToken);
  sessionStorage.removeItem(PAYMENT_SESSION.enrollmentPhotoUrl);
  sessionStorage.removeItem(PAYMENT_SESSION.bookingCheckoutToken);
  sessionStorage.removeItem(PAYMENT_SESSION.orderId);
  sessionStorage.removeItem(PAYMENT_SESSION.paymentUrl);
  sessionStorage.removeItem(PAYMENT_SESSION.amount);
  sessionStorage.removeItem(PAYMENT_SESSION.context);
}

function successMessage(context: PaymentContext, id: number) {
  if (context === 'enrollment') {
    return `Payment successful. Enrollment #${id} is confirmed.`;
  }
  return `Payment successful. Booking #${id} is submitted for admin approval.`;
}

function StatusHeader({ status }: { status: PaymentUiStatus }) {
  const config = {
    loading: {
      icon: Loader2,
      spin: true,
      title: 'Checking payment',
      tone: 'text-neutral-900',
      ring: 'bg-neutral-100',
    },
    paid: {
      icon: CheckCircle2,
      spin: false,
      title: 'Payment successful',
      tone: 'text-green-800',
      ring: 'bg-green-100',
    },
    pending: {
      icon: Clock,
      spin: false,
      title: 'Payment processing',
      tone: 'text-amber-900',
      ring: 'bg-amber-100',
    },
    failed: {
      icon: XCircle,
      spin: false,
      title: 'Payment not completed',
      tone: 'text-destructive',
      ring: 'bg-red-100',
    },
    error: {
      icon: AlertCircle,
      spin: false,
      title: 'Could not verify payment',
      tone: 'text-destructive',
      ring: 'bg-red-100',
    },
  } as const;

  const item = config[status];
  const Icon = item.icon;

  return (
    <div className="flex items-start gap-4">
      <div
        className={`flex size-12 shrink-0 items-center justify-center rounded-full ${item.ring}`}
      >
        <Icon
          className={`size-6 ${item.tone} ${item.spin ? 'animate-spin' : ''}`}
          aria-hidden
        />
      </div>
      <div>
        <h2 className={`text-xl font-semibold ${item.tone}`}>{item.title}</h2>
        {status === 'pending' ? (
          <p className="mt-1 text-xs text-neutral-500">
            Checking with the bank every few seconds (up to ~2 minutes)
          </p>
        ) : null}
      </div>
    </div>
  );
}

function PaymentReturnActions({
  status,
  retryPath,
  context,
  onRefresh,
}: {
  status: PaymentUiStatus;
  retryPath: string;
  context: PaymentContext | null;
  onRefresh: () => void;
}) {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {status === 'paid' ? (
        <>
          {context === 'enrollment' ? (
            <Button asChild>
              <Link to="/my-enrollments">My enrollments</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to="/my-bookings">View my bookings</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to="/">Back to home</Link>
          </Button>
        </>
      ) : null}

      {status === 'pending' ? (
        <>
          <Button type="button" variant="default" onClick={onRefresh}>
            <RefreshCw className="size-4" aria-hidden />
            Check again
          </Button>
          <Button asChild variant="outline">
            <Link to="/contact">Contact support</Link>
          </Button>
        </>
      ) : null}

      {(status === 'failed' || status === 'error') && (
        <>
          <Button asChild>
            <Link to={retryPath}>
              {retryPath === '/enroll'
                ? 'Try Pay & Enroll again'
                : 'Return to My Bookings'}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Back to home</Link>
          </Button>
        </>
      )}
    </div>
  );
}