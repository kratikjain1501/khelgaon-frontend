import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  calculateEnrollmentFees,
  getMyEnrollments,
  initiateRenewalCheckout,
} from '@/lib/api/enrollment';
import { getFeePeriods } from '@/lib/api/fee-periods';
import { getPublicSlots } from '@/lib/api/slots';
import { getSportsSubCategories } from '@/lib/api/sports-sub-categories';
import { ApiError } from '@/lib/api/client';
import { startHdfcCheckout } from '@/lib/payment/start-hdfc-checkout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { getHdfcPaymentStatus } from '@/lib/api/payments';
import { formatDate } from '@/lib/format/date';

function formatAmount(amount: string) {
  const n = Number(amount);
  return Number.isNaN(n)
    ? amount
    : n.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

function paymentDueLabel(
  status: string | undefined,
  endDate: string,
) {
  if (status === 'overdue') {
    return `Fees overdue since ${formatDate(endDate)}`;
  }

  if (status === 'due_soon') {
    return `Fees due by ${formatDate(endDate)}`;
  }

  if (status === 'inactive') {
    return 'Enrollment inactive — renew to continue';
  }

  return `Valid until ${formatDate(endDate)}`;
}

export function RenewEnrollmentPage() {
  const { enrollmentId } = useParams({ strict: false }) as {
    enrollmentId: string;
  };
  const navigate = useNavigate();
  const id = Number(enrollmentId);
  const [periodId, setPeriodId] = useState('');
  const [slotId, setSlotId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const enrollmentsQuery = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: getMyEnrollments,
  });

  const hdfcQuery = useQuery({
    queryKey: ['hdfc-status'],
    queryFn: getHdfcPaymentStatus,
  });

  const enrollment = enrollmentsQuery.data?.find(
    (row) => row.enrollmentId === id,
  );

  const { data: feePeriods = [] } = useQuery({
    queryKey: ['public-fee-periods'],
    queryFn: getFeePeriods,
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['public-sub-categories'],
    queryFn: getSportsSubCategories,
  });

  const categoriesForSport = useMemo(
    () =>
      subCategories.filter(
        (category) => category.sportsId === enrollment?.sportsId,
      ),
    [subCategories, enrollment?.sportsId],
  );

  const categoryId =
    enrollment?.categoryId != null ? String(enrollment.categoryId) : '';

  const { data: slots = [] } = useQuery({
    queryKey: ['renew-slots', enrollment?.sportsId, categoryId],
    queryFn: () =>
      getPublicSlots(
        enrollment!.sportsId!,
        categoriesForSport.length > 0 ? enrollment!.categoryId : null,
      ),
    enabled: Boolean(enrollment?.sportsId),
  });

  const canQuote =
    Boolean(enrollment?.canRenew) &&
    Boolean(periodId) &&
    Boolean(slotId || slots.length === 0);

  const feeQuoteQuery = useQuery({
    queryKey: [
      'renew-fee-quote',
      id,
      periodId,
      slotId,
      enrollment?.aadharNo,
    ],
    queryFn: () =>
      calculateEnrollmentFees({
        sportsId: enrollment!.sportsId!,
        periodId: Number(periodId),
        categoryId: enrollment?.categoryId ?? null,
        renewEnrollmentId: id,
        aadharNo: enrollment!.aadharNo,
      }),
    enabled: canQuote && Boolean(enrollment),
  });

  const payMutation = useMutation({
    mutationFn: initiateRenewalCheckout,
  });

  const handlePay = async () => {
    if (!enrollment?.canRenew || !periodId) {
      return;
    }

    const resolvedSlotId =
      slotId || (slots.length === 1 ? String(slots[0].slotId) : '');

    if (slots.length > 0 && !resolvedSlotId) {
      setError('Please select a time slot.');
      return;
    }

    setError(null);

    try {
      const response = await payMutation.mutateAsync({
        enrollmentId: id,
        periodId: Number(periodId),
        slotId: Number(resolvedSlotId),
        categoryId: enrollment.categoryId,
      });

      if (
        response.paymentRequired &&
        response.paymentUrl &&
        response.checkoutToken &&
        response.orderId
      ) {
        startHdfcCheckout({
          paymentUrl: response.paymentUrl,
          orderId: response.orderId,
          amount: response.amount,
          mobileNo: enrollment.mobileNo,
          context: 'enrollment',
          enrollmentCheckoutToken: response.checkoutToken,
        });
        return;
      }

      await navigate({ to: '/my-enrollments' });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to start renewal payment.',
      );
    }
  };

  if (enrollmentsQuery.isLoading) {
    return <p className="text-sm text-neutral-600">Loading enrollment…</p>;
  }

  if (!enrollment) {
    return (
      <div className="space-y-4">
        <p className="alert-error">Enrollment not found for your account.</p>
        <Button asChild variant="outline">
          <Link to="/my-enrollments">Back to My Enrollments</Link>
        </Button>
      </div>
    );
  }

  if (!enrollment.canRenew) {
    return (
      <div className="space-y-4">
        <p className="alert-warning">
          This enrollment cannot be renewed right now. If your plan is still
          active, wait until the end date. If you left the sport, ask admin to
          deactivate before renewing.
        </p>
        <Button asChild variant="outline">
          <Link to="/my-enrollments">Back</Link>
        </Button>
      </div>
    );
  }

  const hdfcOn = hdfcQuery.data?.enabled ?? false;
  const feeQuote = feeQuoteQuery.data;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2">
          <Link to="/my-enrollments">← My Enrollments</Link>
        </Button>
        <h1 className="text-2xl font-bold text-neutral-900">Renew enrollment</h1>
        <p className="mt-1 text-sm text-neutral-600">
          {enrollment.studentName} · {enrollment.sportsName}
        </p>
        <p className="mt-2 text-sm font-medium text-amber-800">
          {paymentDueLabel(enrollment.paymentDueStatus, enrollment.endDate)}
        </p>
      </div>

      <div className="space-y-5 rounded-xl border bg-white p-4 shadow-sm sm:p-6">
        <p className="text-sm text-neutral-700">
          Choose a <strong>new payment period</strong> (e.g. switch from monthly
          to yearly). One-time registration fee is not charged again on renewal.
        </p>
        {enrollment.renewalAnchoredToPaymentDate ? (
          <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
            Coach/admin has re-activated this <strong>sport</strong> enrollment.
            Your next paid period will start on the{' '}
            <strong>payment date</strong> (not back-dated to your old end date).
          </p>
        ) : (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Even if you pay after a long gap, validity continues from{' '}
            <strong>the day after your previous end date</strong> (
            {formatDate(enrollment.endDate)}). To start fresh from the payment day instead,
            ask coach/admin to deactivate and re-activate this{' '}
            <strong>sport only</strong> (other sports are not affected).
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="renew-period">Payment period</Label>
          <select
            id="renew-period"
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm"
            value={periodId}
            onChange={(event) => setPeriodId(event.target.value)}
          >
            <option value="">Select period</option>
            {feePeriods.map((period) => (
              <option key={period.periodId} value={period.periodId}>
                {period.periodName}
              </option>
            ))}
          </select>
        </div>

        {slots.length > 0 ? (
          <div className="space-y-2">
            <Label htmlFor="renew-slot">Time slot</Label>
            <select
              id="renew-slot"
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm"
              value={slotId}
              onChange={(event) => setSlotId(event.target.value)}
            >
              <option value="">Select slot</option>
              {slots.map((slot) => (
                <option key={slot.slotId} value={slot.slotId}>
                  {slot.description || `Slot #${slot.slotId}`}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {feeQuoteQuery.isLoading ? (
          <p className="text-sm text-neutral-500">Calculating fees…</p>
        ) : null}

        {feeQuote ? (
          <dl className="grid gap-2 rounded-lg bg-neutral-50 p-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-600">Registration (renewal)</dt>
              <dd>Rs {formatAmount(feeQuote.registrationFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-600">Period fee</dt>
              <dd>Rs {formatAmount(feeQuote.enrollmentFee)}</dd>
            </div>
            {feeQuote.memberDiscountApplied ? (
              <div className="flex justify-between text-green-700">
                <dt>Member discount ({feeQuote.memberDiscountPercent}%)</dt>
                <dd>− Rs {formatAmount(feeQuote.memberDiscountAmount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between font-semibold">
              <dt>Total to pay</dt>
              <dd>Rs {formatAmount(feeQuote.totalFee)}</dd>
            </div>
            {feeQuote.projectedCoverageStart &&
            feeQuote.projectedCoverageEnd ? (
              <p className="text-xs text-neutral-600">
                New validity:{' '}
                <strong>{formatDate(feeQuote.projectedCoverageStart)}</strong> to{' '}
                <strong>{formatDate(feeQuote.projectedCoverageEnd)}</strong> (
                {feeQuote.periodName}).
                {feeQuote.renewalAnchoredToPaymentDate
                  ? ' Period starts on payment date (admin re-activation).'
                  : ' Period continues from your previous end date, not the payment day.'}
              </p>
            ) : (
              <p className="text-xs text-neutral-500">
                Select a period to preview new start and end dates.
              </p>
            )}
          </dl>
        ) : null}

        {error ? <p className="alert-error text-sm">{error}</p> : null}

        <Button
          type="button"
          className="w-full"
          disabled={
            !hdfcOn ||
            !feeQuote ||
            payMutation.isPending ||
            !periodId ||
            (slots.length > 0 && !slotId && slots.length !== 1)
          }
          onClick={() => void handlePay()}
        >
          {payMutation.isPending
            ? 'Redirecting to payment…'
            : feeQuote
              ? `Pay Rs ${formatAmount(feeQuote.totalFee)} & renew`
              : 'Select period to continue'}
        </Button>
      </div>
    </div>
  );
}