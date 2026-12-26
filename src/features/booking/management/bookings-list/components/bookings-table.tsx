import { CalendarClock, Check, IndianRupee, MoreHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  WORKFLOW_ACTION_NAMES,
  type BookingRecord,
} from '@/lib/api/booking/bookings';
import { getEffectiveBookingDate } from '@/lib/booking/booking-display';
import {
  formatBookingStatusLabel,
  resolveBookingStatusClassName,
} from '@/lib/booking/booking-status';
import { format12HourTimeRange } from '@/lib/format/booking-time';
import { formatDate } from '@/lib/format/date';
import { isBookingPaid } from '@/lib/booking/booking-payment';

function formatAmount(amount: string | null) {
  if (!amount) {
    return '—';
  }

  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

function formatSlotLabel(booking: BookingRecord) {
  if (!booking.slotDescription) {
    return booking.slotId ? `Slot #${booking.slotId}` : '—';
  }

  if (booking.slotStartTime && booking.slotEndTime) {
    return `${booking.slotDescription} (${format12HourTimeRange(booking.slotStartTime, booking.slotEndTime)})`;
  }

  return booking.slotDescription;
}

type BookingsTableProps = {
  bookings: BookingRecord[];
  page: number;
  limit: number;
  selectedBookingId: number | null;
  onApprove: (booking: BookingRecord) => void;
  onReject: (booking: BookingRecord) => void;
  onEditFee: (booking: BookingRecord) => void;
  onReschedule: (booking: BookingRecord) => void;
};

export function BookingsTable({
  bookings,
  page,
  limit,
  selectedBookingId,
  onApprove,
  onReject,
  onEditFee,
  onReschedule,
}: BookingsTableProps) {
  const rowOffset = (page - 1) * limit;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[1100px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Student</th>
            <th className="px-4 py-3 text-left font-medium">Mobile</th>
            <th className="px-4 py-3 text-left font-medium">Sport</th>
            <th className="px-4 py-3 text-left font-medium">Booking Date</th>
            <th className="px-4 py-3 text-left font-medium">Slot</th>
            <th className="px-4 py-3 text-left font-medium">Total Fee</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking, index) => {
            const statusName = booking.statusName;
            const isRejected =
              statusName === WORKFLOW_ACTION_NAMES.REJECTED;
            const isCancelled =
              statusName === WORKFLOW_ACTION_NAMES.CANCELLED;
            const isPending =
              statusName === WORKFLOW_ACTION_NAMES.FORWARD_FOR_APPROVAL;
            const isApproved =
              statusName === WORKFLOW_ACTION_NAMES.APPROVED;
            const isPaid = isBookingPaid(booking.transactionStatus);
            const canApprove = isPending && !isPaid;
            const canReject =
              (isPending || isApproved) &&
              !isPaid &&
              !isRejected &&
              !isCancelled;
            const canEditFee = isPending && !isPaid;
            const canReschedule =
              !isRejected && !isCancelled && (isPending || isApproved);
            const rescheduleLabel = isPending
              ? 'Approve and Reschedule'
              : 'Reschedule';
            const isSelected = selectedBookingId === booking.bookingId;

            return (
              <tr
                key={booking.bookingId}
                className={`border-b last:border-b-0 ${isSelected ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">
                  {rowOffset + index + 1}
                </td>
                <td className="px-4 py-3 font-medium">{booking.studentName}</td>
                <td className="px-4 py-3">{booking.mobileNo}</td>
                <td className="px-4 py-3">{booking.sportsName ?? '—'}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(getEffectiveBookingDate(booking))}
                </td>
                <td className="max-w-[220px] px-4 py-3">{formatSlotLabel(booking)}</td>
                <td className="px-4 py-3 font-medium">
                  Rs {formatAmount(booking.totalFee)}
                </td>
                <td className="px-4 py-3">
                  <span className={resolveBookingStatusClassName(statusName)}>
                    {formatBookingStatusLabel(statusName, booking.status)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {canApprove ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onApprove(booking)}
                      >
                        <Check className="size-3.5" />
                        Approve
                      </Button>
                    ) : null}

                    {canReject ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onReject(booking)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="size-3.5" />
                        Reject
                      </Button>
                    ) : null}

                    {canEditFee ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onEditFee(booking)}
                      >
                        <IndianRupee className="size-3.5" />
                        Fee
                      </Button>
                    ) : null}

                    {canReschedule ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onReschedule(booking)}
                      >
                        <CalendarClock className="size-3.5" />
                        {rescheduleLabel}
                      </Button>
                    ) : null}

                    {!canApprove &&
                    !canReject &&
                    !canReschedule &&
                    !canEditFee ? (
                      <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                        <MoreHorizontal className="size-3.5" />
                        No actions
                      </span>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
