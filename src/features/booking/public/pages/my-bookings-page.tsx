import { Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getHdfcPaymentStatus } from '@/lib/api/payments';
import { useState } from 'react';
import {
  cancelMyBooking,
  getMyBookings,
  initiateApprovedBookingPayment,
  WORKFLOW_ACTION_NAMES,
} from '@/lib/api/booking/bookings';
import { isBookingPaid } from '@/lib/booking/booking-payment';
import { ApiError } from '@/lib/api/client';
import {
  getEffectiveBookingDate,
  hasBeenRescheduled,
} from '@/lib/booking/booking-display';
import {
  formatBookingStatusLabel,
  isTerminalBookingWorkflow,
  resolveBookingStatusClassName,
} from '@/lib/booking/booking-status';
import { format12HourTimeRange } from '@/lib/format/booking-time';
import { formatDate } from '@/lib/format/date';
import {
  getPaymentCheckoutWaitFromError,
  PaymentCheckoutWaitMessage,
} from '@/components/payment/payment-checkout-wait-message';
import { startHdfcCheckout } from '@/lib/payment/start-hdfc-checkout';
import { Button } from '@/components/ui/button';
import { MemberPageHero } from '@/features/member-portal/components/member-page-hero';
import { confirmAction } from '@/lib/confirm';
import { useAuthStore } from '@/stores/auth.store';

function canCancelBooking(record: {
  statusName: string | null;
  transactionStatus: string | null;
}) {
  if (isBookingPaid(record.transactionStatus)) {
    return false;
  }

  return !isTerminalBookingWorkflow(record.statusName);
}

function formatAmount(amount: string | null) {
  if (!amount) {
    return '-';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

function formatSlotLabel(booking: {
  slotDescription: string | null;
  slotStartTime: string | null;
  slotEndTime: string | null;
  slotId: number | null;
}) {
  if (!booking.slotDescription) {
    return booking.slotId ? `Slot #${booking.slotId}` : '-';
  }

  if (booking.slotStartTime && booking.slotEndTime) {
    return `${booking.slotDescription} (${format12HourTimeRange(booking.slotStartTime, booking.slotEndTime)})`;
  }

  return booking.slotDescription;
}

function canPayForBooking(record: {
  statusName: string | null;
  transactionStatus: string | null;
  totalFee: string | null;
}) {
  if (record.statusName !== WORKFLOW_ACTION_NAMES.APPROVED) {
    return false;
  }

  if (record.transactionStatus === 'Paid') {
    return false;
  }

  const fee = Number(record.totalFee ?? 0);
  return !Number.isNaN(fee) && fee > 0;
}

export function MyBookingsPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [payingId, setPayingId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [payWait, setPayWait] = useState<{
    bookingId: number;
    message: string;
    expiresAt: string;
  } | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const bookingsQuery = useQuery({
    queryKey: ['my-bookings', user?.mobileNo],
    queryFn: getMyBookings,
  });

  const paymentGatewayQuery = useQuery({
    queryKey: ['hdfc-status'],
    queryFn: getHdfcPaymentStatus,
  });

  const hdfcPaymentsEnabled = paymentGatewayQuery.data?.enabled ?? false;

  const handleCancel = async (bookingId: number, studentName: string) => {
    const confirmed = await confirmAction({
      title: 'Cancel booking request?',
      description: `Cancel the slot request for ${studentName}? You can submit a new request later if needed.`,
      confirmLabel: 'Cancel request',
      cancelLabel: 'Keep request',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    setCancelError(null);
    setCancellingId(bookingId);

    try {
      await cancelMyBooking(bookingId);
      await queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    } catch (error) {
      setCancelError(
        error instanceof ApiError
          ? error.message
          : 'Unable to cancel this request. Please try again.',
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handlePay = async (bookingId: number) => {
    setPayError(null);
    if (payWait?.bookingId === bookingId) {
      setPayWait(null);
    }
    setPayingId(bookingId);

    try {
      const response = await initiateApprovedBookingPayment(bookingId);

      if (!response.paymentRequired) {
        await queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
        return;
      }

      if (
        response.paymentUrl &&
        response.checkoutToken &&
        response.orderId &&
        user?.mobileNo
      ) {
        startHdfcCheckout({
          paymentUrl: response.paymentUrl,
          orderId: response.orderId,
          amount: response.amount,
          mobileNo: user.mobileNo,
          context: 'booking',
          bookingCheckoutToken: response.checkoutToken,
        });
        return;
      }

      setPayError('Unable to start payment. Please try again or contact support.');
    } catch (error) {
      if (error instanceof ApiError) {
        const wait = getPaymentCheckoutWaitFromError(error);

        if (wait) {
          setPayWait({ bookingId, ...wait });
          return;
        }
      }

      setPayError(
        error instanceof ApiError
          ? error.message
          : 'Unable to start payment. Please try again.',
      );
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <MemberPageHero
        title="My Bookings"
        description={
          <>
            Facility slot requests for mobile{' '}
            <span className="font-semibold text-white">{user?.mobileNo}</span>.
            Pay only after admin approval — same mobile can be used for family
            bookings with each student&apos;s details.
          </>
        }
        actions={
          <Button
            asChild
            variant="secondary"
            className="border-0 bg-white/95 text-emerald-900 hover:bg-white"
          >
            <Link to="/slot-availability">New request</Link>
          </Button>
        }
      />

      {payError ? <p className="alert-error">{payError}</p> : null}
      {cancelError ? <p className="alert-error">{cancelError}</p> : null}

      {paymentGatewayQuery.isSuccess && !hdfcPaymentsEnabled ? (
        <p className="alert-warning text-sm">
          Online payment is not enabled on the server. Approved bookings cannot
          be paid online until HDFC UAT/production is configured.
        </p>
      ) : null}

      {bookingsQuery.isLoading ? (
        <p className="text-sm text-neutral-600">Loading bookings...</p>
      ) : null}

      {bookingsQuery.isError ? (
        <p className="alert-error">
          {bookingsQuery.error instanceof ApiError
            ? bookingsQuery.error.message
            : 'Unable to load bookings.'}
        </p>
      ) : null}

      {bookingsQuery.data?.length === 0 ? (
        <div className="alert-warning">
          <p>No booking requests yet.</p>
          <p className="mt-2">
            <Link to="/slot-availability" className="text-link">
              Request a slot
            </Link>
          </p>
        </div>
      ) : null}

      {bookingsQuery.data && bookingsQuery.data.length > 0 ? (
        <div className="grid gap-4">
          {bookingsQuery.data.map((record) => {
            const showPay = canPayForBooking(record);
            const showCancel = canCancelBooking(record);

            return (
              <article
                key={record.bookingId}
                className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900">
                      {record.studentName}
                    </h2>
                    <p className="text-sm text-neutral-600">
                      Booking #{record.bookingId}
                    </p>
                  </div>
                  <span
                    className={resolveBookingStatusClassName(record.statusName)}
                  >
                    {formatBookingStatusLabel(record.statusName, record.status)}
                  </span>
                </div>

                {record.statusName === WORKFLOW_ACTION_NAMES.FORWARD_FOR_APPROVAL ? (
                  <p className="alert-warning mt-4 text-sm">
                    Waiting for admin approval. Payment will unlock after approval.
                  </p>
                ) : null}

                {record.statusName === WORKFLOW_ACTION_NAMES.CANCELLED ? (
                  <p className="text-muted-foreground mt-4 text-sm">
                    You cancelled this request.
                    {record.remarks ? ` Note: ${record.remarks}` : null}
                  </p>
                ) : null}

                {record.statusName === WORKFLOW_ACTION_NAMES.REJECTED ? (
                  <p className="alert-error mt-4 text-sm">
                    This request was rejected by admin.
                    {record.remarks ? ` Reason: ${record.remarks}` : null}
                  </p>
                ) : null}

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-neutral-500">Sport</dt>
                    <dd className="font-medium text-neutral-900">
                      {record.sportsName ?? '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Sub-Category</dt>
                    <dd className="font-medium text-neutral-900">
                      {record.categoryName ?? 'N/A'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Booking Date</dt>
                    <dd className="font-medium text-neutral-900">
                      {formatDate(getEffectiveBookingDate(record))}
                      {hasBeenRescheduled(record) ? (
                        <span className="ml-2 text-xs font-normal text-amber-700">
                          (Rescheduled)
                        </span>
                      ) : null}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Slot</dt>
                    <dd className="font-medium text-neutral-900">
                      {formatSlotLabel(record)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Payment</dt>
                    <dd className="font-medium text-neutral-900">
                      {record.transactionStatus === 'Paid'
                        ? 'Paid'
                        : 'Pending'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Amount</dt>
                    <dd className="font-medium text-neutral-900">
                      Rs {formatAmount(record.totalFee)}
                    </dd>
                  </div>
                  {record.remarks &&
                  record.statusName !== WORKFLOW_ACTION_NAMES.REJECTED ? (
                    <div className="sm:col-span-2 lg:col-span-3">
                      <dt className="text-neutral-500">Admin note</dt>
                      <dd className="font-medium text-neutral-900">
                        {record.remarks}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {showPay && payWait?.bookingId === record.bookingId ? (
                  <div className="mt-5 border-t border-neutral-100 pt-4">
                    <PaymentCheckoutWaitMessage
                      message={payWait.message}
                      expiresAt={payWait.expiresAt}
                      retryReadyLabel="You can tap Pay again now to open a new payment session."
                      onCanRetry={() =>
                        setPayWait((current) =>
                          current?.bookingId === record.bookingId
                            ? null
                            : current,
                        )
                      }
                    />
                  </div>
                ) : null}

                {showPay ? (
                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-4">
                    <Button
                      type="button"
                      onClick={() => void handlePay(record.bookingId)}
                      disabled={
                        payingId === record.bookingId ||
                        !hdfcPaymentsEnabled ||
                        payWait?.bookingId === record.bookingId
                      }
                    >
                      {payingId === record.bookingId
                        ? 'Opening payment…'
                        : `Pay Rs ${formatAmount(record.totalFee)}`}
                    </Button>
                    <p className="text-muted-foreground text-xs">
                      Admin approved this slot. Complete payment to confirm.
                    </p>
                  </div>
                ) : null}

                {record.statusName === WORKFLOW_ACTION_NAMES.APPROVED &&
                isBookingPaid(record.transactionStatus) ? (
                  <p className="alert-success mt-4 text-sm">
                    Payment received. Your slot request is confirmed.
                  </p>
                ) : null}

                {showCancel ? (
                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      disabled={cancellingId === record.bookingId}
                      onClick={() =>
                        void handleCancel(record.bookingId, record.studentName)
                      }
                    >
                      {cancellingId === record.bookingId
                        ? 'Cancelling…'
                        : 'Cancel request'}
                    </Button>
                    <p className="text-muted-foreground text-xs">
                      Cancel before payment if you no longer need this slot.
                    </p>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}