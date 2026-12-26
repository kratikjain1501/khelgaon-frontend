import { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingFilters,
  type BookingFiltersState,
} from '@/features/booking/management/bookings-list/components/booking-filters';
import { BookingFeeDialog } from '@/features/booking/management/bookings-list/components/booking-fee-dialog';
import {
  BookingRemarksDialog,
  type BookingRemarksFormValues,
} from '@/features/booking/management/bookings-list/components/booking-remarks-dialog';
import {
  BookingRescheduleDialog,
  type BookingRescheduleFormValues,
} from '@/features/booking/management/bookings-list/components/booking-reschedule-dialog';
import { BookingsPagination } from '@/features/booking/management/bookings-list/components/bookings-pagination';
import { BookingsTable } from '@/features/booking/management/bookings-list/components/bookings-table';
import {
  useApproveBooking,
  useRejectBooking,
  useRescheduleBooking,
  useUpdateBookingFee,
} from '@/features/booking/management/bookings-list/hooks/use-booking-actions';
import { useAdminBookings } from '@/features/booking/management/bookings-list/hooks/use-admin-bookings';
import { useBookingSportsList } from '@/features/booking/management/booking-sports/hooks/use-booking-sports';
import { useWorkflowActionsList } from '@/features/workflow-actions/hooks/use-workflow-actions';
import { ApiError } from '@/lib/api/client';
import {
  WORKFLOW_ACTION_NAMES,
  type BookingRecord,
} from '@/lib/api/booking/bookings';

const DEFAULT_LIMIT = 20;

const emptyFilters: BookingFiltersState = {
  page: 1,
  limit: DEFAULT_LIMIT,
};

type DialogMode = 'approve' | 'reject' | 'fee' | 'reschedule' | null;

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export function BookingsManagementPage() {
  const { data: sports = [] } = useBookingSportsList();
  const { data: workflowActions = [] } = useWorkflowActionsList();
  const [draftFilters, setDraftFilters] =
    useState<BookingFiltersState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<BookingFiltersState>(emptyFilters);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    null,
  );
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useAdminBookings(appliedFilters);
  const approveMutation = useApproveBooking();
  const rejectMutation = useRejectBooking();
  const rescheduleMutation = useRescheduleBooking();
  const updateFeeMutation = useUpdateBookingFee();

  const totalBookings = data?.meta?.total ?? 0;
  const bookings = data?.data ?? [];

  const bookingWorkflowActions = useMemo(
    () =>
      workflowActions.filter((action) =>
        (
          [
            WORKFLOW_ACTION_NAMES.FORWARD_FOR_APPROVAL,
            WORKFLOW_ACTION_NAMES.APPROVED,
            WORKFLOW_ACTION_NAMES.REJECTED,
            WORKFLOW_ACTION_NAMES.CANCELLED,
          ] as string[]
        ).includes(action.name),
      ),
    [workflowActions],
  );

  const sportSummary = useMemo(() => {
    if (!bookings.length) {
      return null;
    }

    const counts = new Map<string, number>();

    for (const booking of bookings) {
      const sportName = booking.sportsName ?? 'Unknown';
      counts.set(sportName, (counts.get(sportName) ?? 0) + 1);
    }

    return [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .map(([sportName, count]) => `${sportName}: ${count}`)
      .join(' · ');
  }, [bookings]);

  const closeDialog = () => {
    setDialogMode(null);
    setSelectedBooking(null);
    setDialogError(null);
  };

  const openDialog = (mode: DialogMode, booking: BookingRecord) => {
    setSelectedBooking(booking);
    setDialogMode(mode);
    setDialogError(null);
  };

  const handleApplyFilters = () => {
    setAppliedFilters({ ...draftFilters, page: 1, limit: DEFAULT_LIMIT });
  };

  const handleResetFilters = () => {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const handlePageChange = (page: number) => {
    setAppliedFilters((current) => ({ ...current, page }));
  };

  const handleRemarksSubmit = async (values: BookingRemarksFormValues) => {
    if (!selectedBooking || !dialogMode) {
      return;
    }

    setDialogError(null);

    try {
      if (dialogMode === 'approve') {
        await approveMutation.mutateAsync({
          bookingId: selectedBooking.bookingId,
          payload: {
            ...(values.totalFee ? { totalFee: values.totalFee } : {}),
            ...(values.remarks?.trim()
              ? { remarks: values.remarks.trim() }
              : {}),
          },
        });
      } else if (dialogMode === 'reject') {
        await rejectMutation.mutateAsync({
          bookingId: selectedBooking.bookingId,
          payload: { remarks: values.remarks.trim() },
        });
      }

      closeDialog();
    } catch (mutationError) {
      setDialogError(
        getErrorMessage(mutationError, 'Unable to update booking status.'),
      );
    }
  };

  const handleFeeSubmit = async (values: {
    totalFee: string;
    remarks: string;
  }) => {
    if (!selectedBooking) {
      return;
    }

    setDialogError(null);

    try {
      await updateFeeMutation.mutateAsync({
        bookingId: selectedBooking.bookingId,
        payload: {
          totalFee: values.totalFee,
          ...(values.remarks ? { remarks: values.remarks } : {}),
        },
      });

      closeDialog();
    } catch (mutationError) {
      setDialogError(
        getErrorMessage(mutationError, 'Unable to update booking fee.'),
      );
    }
  };

  const handleRescheduleSubmit = async (values: BookingRescheduleFormValues) => {
    if (!selectedBooking) {
      return;
    }

    setDialogError(null);

    try {
      await rescheduleMutation.mutateAsync({
        bookingId: selectedBooking.bookingId,
        payload: {
          bookingDate: values.bookingDate,
          slotId: Number(values.slotId),
        },
      });

      closeDialog();
    } catch (mutationError) {
      setDialogError(
        getErrorMessage(mutationError, 'Unable to reschedule booking.'),
      );
    }
  };

  const isRemarksDialogOpen =
    dialogMode === 'approve' || dialogMode === 'reject';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Bookings</h1>
        <p className="text-muted-foreground text-sm">
          Review booking requests, approve or reject them, edit fees, and
          approve pending bookings or approve and reschedule to another free slot.
        </p>
      </div>

      <BookingFilters
        filters={draftFilters}
        sports={sports}
        workflowActions={bookingWorkflowActions}
        onChange={setDraftFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <Card>
        <CardHeader>
          <CardTitle>Booking List</CardTitle>
          <CardDescription>
            {totalBookings > 0
              ? `${totalBookings} total booking${totalBookings === 1 ? '' : 's'} found`
              : 'No bookings match the current filters.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {sportSummary ? (
            <p className="alert-info">
              Current page by sport: {sportSummary}
            </p>
          ) : null}

          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading bookings...</p>
          ) : null}

          {isError ? (
            <p className="text-destructive text-sm">
              {error instanceof Error ? error.message : 'Failed to load bookings'}
            </p>
          ) : null}

          {bookings.length > 0 && data?.meta ? (
            <>
              <BookingsTable
                bookings={bookings}
                page={data.meta.page}
                limit={data.meta.limit}
                selectedBookingId={selectedBooking?.bookingId ?? null}
                onApprove={(booking) => openDialog('approve', booking)}
                onReject={(booking) => openDialog('reject', booking)}
                onEditFee={(booking) => openDialog('fee', booking)}
                onReschedule={(booking) => openDialog('reschedule', booking)}
              />
              <BookingsPagination
                meta={data.meta}
                onPageChange={handlePageChange}
              />
            </>
          ) : null}

          {!isLoading && !isError && bookings.length === 0 ? (
            <p className="text-muted-foreground text-sm">No bookings found.</p>
          ) : null}
        </CardContent>
      </Card>

      <BookingRemarksDialog
        booking={selectedBooking}
        mode={dialogMode === 'approve' || dialogMode === 'reject' ? dialogMode : null}
        open={isRemarksDialogOpen}
        isSubmitting={approveMutation.isPending || rejectMutation.isPending}
        errorMessage={dialogError}
        onOpenChange={(open) => {
          if (!open) {
            closeDialog();
          }
        }}
        onSubmit={handleRemarksSubmit}
      />

      <BookingFeeDialog
        booking={selectedBooking}
        open={dialogMode === 'fee'}
        isSubmitting={updateFeeMutation.isPending}
        errorMessage={dialogError}
        onOpenChange={(open) => {
          if (!open) {
            closeDialog();
          }
        }}
        onSubmit={handleFeeSubmit}
      />

      <BookingRescheduleDialog
        booking={selectedBooking}
        open={dialogMode === 'reschedule'}
        isSubmitting={rescheduleMutation.isPending}
        errorMessage={dialogError}
        onOpenChange={(open) => {
          if (!open) {
            closeDialog();
          }
        }}
        onSubmit={handleRescheduleSubmit}
      />
    </div>
  );
}
