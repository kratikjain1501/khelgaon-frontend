import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { getMyBookings } from '@/lib/api/booking/bookings';
import { ApiError } from '@/lib/api/client';
import {
  getEffectiveBookingDate,
  hasBeenRescheduled,
} from '@/lib/booking/booking-display';
import {
  formatBookingStatusLabel,
  resolveBookingStatusClassName,
} from '@/lib/booking/booking-status';
import { format12HourTimeRange } from '@/lib/format/booking-time';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';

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

export function MyBookingsPage() {
  const user = useAuthStore((state) => state.user);

  const bookingsQuery = useQuery({
    queryKey: ['my-bookings', user?.mobileNo],
    queryFn: getMyBookings,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">My Bookings</h1>
          <p className="mt-1 text-sm text-neutral-600">
            All bookings linked to mobile number{' '}
            <span className="font-semibold">{user?.mobileNo}</span>.
          </p>
        </div>
        <Button asChild>
          <Link to="/bookings" search={{ sportId: undefined }}>
            Book a new slot
          </Link>
        </Button>
      </div>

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
          <p>No bookings found for this mobile number yet.</p>
          <p className="mt-2">
            <Link
              to="/bookings"
              search={{ sportId: undefined }}
              className="text-link"
            >
              Book a slot now
            </Link>
          </p>
        </div>
      ) : null}

      {bookingsQuery.data && bookingsQuery.data.length > 0 ? (
        <div className="grid gap-4">
          {bookingsQuery.data.map((record) => (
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
                <span className={resolveBookingStatusClassName(record.statusName)}>
                  {formatBookingStatusLabel(record.statusName, record.status)}
                </span>
              </div>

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
                    {getEffectiveBookingDate(record)}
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
                  <dt className="text-neutral-500">Mobile</dt>
                  <dd className="font-medium text-neutral-900">{record.mobileNo}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Total Fee</dt>
                  <dd className="font-medium text-neutral-900">
                    Rs {formatAmount(record.totalFee)}
                  </dd>
                </div>
                {record.remarks ? (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <dt className="text-neutral-500">Remarks</dt>
                    <dd className="font-medium text-neutral-900">{record.remarks}</dd>
                  </div>
                ) : null}
              </dl>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
