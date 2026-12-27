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
import { RenewalCoverageNotice } from '@/features/enrollments/components/renewal-coverage-notice';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth.store';
import { isSuperAdmin } from '@/lib/auth/permissions';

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
  const [adminDiscountAmount, setAdminDiscountAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const authUser = useAuthStore((state) => state.user);
  const isSuperAdminRenewal = isSuperAdmin(authUser);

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

  const { data: renewSlotsPayload } = useQuery({
    queryKey: ['renew-slots', enrollment?.sportsId, categoryId],
    queryFn: () =>
      getPublicSlots(
        enrollment!.sportsId!,
        categoriesForSport.length > 0 ? enrollment!.categoryId : null,
        { excludeEnrollmentId: id },
      ),
    enabled: Boolean(enrollment?.sportsId),
  });

  const slots = renewSlotsPayload?.slots ?? [];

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

  const feeQuote = feeQuoteQuery.data;
  const actualTotalFee = feeQuote ? Number(feeQuote.originalTotalFee) : 0;
  const parsedAdminDiscount = Number(adminDiscountAmount);
  const adminDiscountValue =
    isSuperAdminRenewal && !Number.isNaN(parsedAdminDiscount)
      ? Math.max(0, parsedAdminDiscount)
      : 0;
  const finalPayableAmount = Math.max(0, actualTotalFee - adminDiscountValue);
  const adminDiscountExceedsTotal =
    isSuperAdminRenewal && adminDiscountValue > actualTotalFee;
  const displayPayableAmount =
    isSuperAdminRenewal && feeQuote?.adminDiscountAllowed
      ? finalPayableAmount
      : feeQuote
        ? Number(feeQuote.totalFee)
        : 0;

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

    if (isSuperAdminRenewal && adminDiscountValue > actualTotalFee) {
      setError('Discount amount cannot be greater than the total fee.');
      return;
    }

    setError(null);

    try {
      const response = await payMutation.mutateAsync({
        enrollmentId: id,
        periodId: Number(periodId),
        slotId: Number(resolvedSlotId),
        categoryId: enrollment.categoryId,
        ...(isSuperAdminRenewal && adminDiscountValue > 0
          ? { adminDiscountAmount: adminDiscountValue }
          : {}),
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
          This enrollment cannot be renewed. You may already have a newer paid
          enrollment for this sport, your plan may still be active (renew near
          the end date), or this record was replaced after a fresh enrollment.
          Use the latest enrollment on My Enrollments.
        </p>
        <Button asChild variant="outline">
          <Link to="/my-enrollments">Back</Link>
        </Button>
      </div>
    );
  }

  const hdfcOn = hdfcQuery.data?.enabled ?? false;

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
          to yearly). One-time registration fee is not charged again while your
          sport enrollment stays active (not deactivated).
        </p>
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Even if you pay days later, validity runs from{' '}
          <strong>the day after your previous end date</strong> (
          {formatDate(enrollment.endDate)} → next period starts the following
          day). If you will be away and do not want to pay for those days, ask
          your coach to <strong>deactivate</strong> this sport enrollment before
          you leave — after deactivation you must enroll fresh and registration
          fee applies again from the payment date.
        </p>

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
          <RenewalCoverageNotice
            coverageStart={feeQuote.projectedCoverageStart}
            coverageEnd={feeQuote.projectedCoverageEnd}
            periodName={feeQuote.periodName}
            awaitingPeriodSelection={
              Boolean(periodId) && !feeQuote.projectedCoverageStart
            }
          />
        ) : (
          <RenewalCoverageNotice awaitingPeriodSelection />
        )}

        {feeQuote ? (
          <dl className="grid gap-2 rounded-lg bg-neutral-50 p-4 text-sm">
            {isSuperAdminRenewal && feeQuote.adminDiscountAllowed ? (
              <>
                <p className="alert-warning-sm mb-1">
                  Super Admin renewal — enter a manual discount below.
                </p>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Registration (renewal)</dt>
                  <dd>Rs {formatAmount(feeQuote.originalRegistrationFee)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Period fee (actual)</dt>
                  <dd>Rs {formatAmount(feeQuote.originalEnrollmentFee)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt>Actual total</dt>
                  <dd>Rs {formatAmount(feeQuote.originalTotalFee)}</dd>
                </div>
                <div className="space-y-2 border-t border-neutral-200 pt-3">
                  <Label htmlFor="renew-admin-discount">
                    Super Admin discount (Rs)
                  </Label>
                  <Input
                    id="renew-admin-discount"
                    inputMode="decimal"
                    placeholder="e.g. 200"
                    value={adminDiscountAmount}
                    onChange={(event) =>
                      setAdminDiscountAmount(
                        event.target.value.replace(/[^\d.]/g, ''),
                      )
                    }
                  />
                  {adminDiscountExceedsTotal ? (
                    <p className="text-destructive text-sm">
                      Discount cannot exceed actual total fee.
                    </p>
                  ) : null}
                </div>
                <div className="flex justify-between text-green-800">
                  <dt>Discount applied</dt>
                  <dd>Rs {formatAmount(String(adminDiscountValue))}</dd>
                </div>
                <div className="flex justify-between text-base font-semibold">
                  <dt>Final payable</dt>
                  <dd>Rs {formatAmount(String(displayPayableAmount))}</dd>
                </div>
              </>
            ) : (
              <>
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
              </>
            )}
          </dl>
        ) : null}

        {error ? <p className="alert-error text-sm">{error}</p> : null}

        {feeQuote?.projectedCoverageStart && feeQuote.projectedCoverageEnd ? (
          <p className="text-center text-xs text-neutral-600">
            By paying, you agree to the renewal dates shown above.
          </p>
        ) : null}

        <Button
          type="button"
          className="w-full"
          disabled={
            !hdfcOn ||
            !feeQuote ||
            payMutation.isPending ||
            !periodId ||
            adminDiscountExceedsTotal ||
            (slots.length > 0 && !slotId && slots.length !== 1)
          }
          onClick={() => void handlePay()}
        >
          {payMutation.isPending
            ? 'Redirecting to payment…'
            : feeQuote
              ? `Pay Rs ${formatAmount(String(displayPayableAmount))} & renew`
              : 'Select period to continue'}
        </Button>
      </div>
    </div>
  );
}