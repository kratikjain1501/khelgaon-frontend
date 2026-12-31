import { useSearch } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  EnrollmentFilters,
  type EnrollmentFiltersState,
} from '@/features/enrollment-management/components/enrollment-filters';
import {
  EnrollmentStatusDialog,
  type EnrollmentStatusFormValues,
} from '@/features/enrollment-management/components/enrollment-status-dialog';
import { ExtendEnrollmentDialog } from '@/features/enrollment-management/components/extend-enrollment-dialog';
import { EnrollmentsPagination } from '@/features/enrollment-management/components/enrollments-pagination';
import { EnrollmentsTable } from '@/features/enrollment-management/components/enrollments-table';
import { useAdminEnrollments } from '@/features/enrollment-management/hooks/use-admin-enrollments';
import {
  useActivateEnrollment,
  useDeactivateEnrollment,
  useExtendEnrollmentEndDate,
} from '@/features/enrollment-management/hooks/use-enrollment-actions';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import type { StudentEnrollmentRecord } from '@/lib/api/enrollment';
import { ApiError } from '@/lib/api/client';
import { SuperAdminCsvExportButton } from '@/components/admin/super-admin-csv-export-button';
import { adminEnrollmentsExportPath } from '@/lib/api/enrollment';
import {
  canManageEnrollments,
  getCoachAssignedSportsId,
  isCoach,
  canExportAdminExcel,
} from '@/lib/auth/permissions';
import { useAuthStore } from '@/stores/auth.store';

const DEFAULT_LIMIT = 20;

const emptyFilters: EnrollmentFiltersState = {
  page: 1,
  limit: DEFAULT_LIMIT,
  status: 'active',
};

type DialogMode = 'extend' | 'deactivate' | 'activate' | null;

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export function EnrollmentsManagementPage() {
  const authUser = useAuthStore((state) => state.user);
  const { data: sports = [] } = useSportsList();
  const isCoachView = isCoach(authUser) && !canManageEnrollments(authUser);
  const coachSportsId = getCoachAssignedSportsId(authUser);
  const coachSportName =
    sports.find((sport) => sport.sportsId === coachSportsId)?.sportsName ?? null;
  const canManageEnrollmentActions =
    canManageEnrollments(authUser) || isCoach(authUser);
  const showExport = canExportAdminExcel(authUser);
  const { paymentDue: initialPaymentDue } = useSearch({
    from: '/authenticated/manage/enrollments',
  });
  const [draftFilters, setDraftFilters] = useState<EnrollmentFiltersState>({
    ...emptyFilters,
    paymentDue: initialPaymentDue,
  });
  const [appliedFilters, setAppliedFilters] = useState<EnrollmentFiltersState>({
    ...emptyFilters,
    paymentDue: initialPaymentDue,
  });
  const exportButton = showExport ? (
    <SuperAdminCsvExportButton
      path={adminEnrollmentsExportPath(appliedFilters)}
      fallbackFilename="enrollments.xlsx"
    />
  ) : null;
  const [selectedEnrollment, setSelectedEnrollment] =
    useState<StudentEnrollmentRecord | null>(null);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useAdminEnrollments(appliedFilters);
  const extendEndDateMutation = useExtendEnrollmentEndDate();
  const deactivateMutation = useDeactivateEnrollment();
  const activateMutation = useActivateEnrollment();

  const totalEnrollments = data?.meta?.total ?? 0;
  const enrollments = data?.data ?? [];
  const isDialogOpen = dialogMode !== null;

  const sportSummary = useMemo(() => {
    if (!enrollments.length) {
      return null;
    }

    const counts = new Map<string, number>();

    for (const enrollment of enrollments) {
      const sportName = enrollment.sportsName ?? 'Unknown';
      counts.set(sportName, (counts.get(sportName) ?? 0) + 1);
    }

    return [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .map(([sportName, count]) => `${sportName}: ${count}`)
      .join(' · ');
  }, [enrollments]);

  const closeDialog = () => {
    setDialogMode(null);
    setSelectedEnrollment(null);
    setDialogError(null);
  };

  const openDialog = (mode: DialogMode, enrollment: StudentEnrollmentRecord) => {
    setSelectedEnrollment(enrollment);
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

  const handleExtendSubmit = async (values: {
    reason: string;
    endDate: string;
  }) => {
    if (!selectedEnrollment) {
      return;
    }

    setDialogError(null);

    try {
      await extendEndDateMutation.mutateAsync({
        enrollmentId: selectedEnrollment.enrollmentId,
        payload: values,
      });

      closeDialog();
    } catch (mutationError) {
      setDialogError(
        getErrorMessage(mutationError, 'Unable to extend enrollment end date.'),
      );
    }
  };

  const handleStatusSubmit = async (values: EnrollmentStatusFormValues) => {
    if (!selectedEnrollment || !dialogMode) {
      return;
    }

    setDialogError(null);

    try {
      if (dialogMode === 'deactivate') {
        await deactivateMutation.mutateAsync({
          enrollmentId: selectedEnrollment.enrollmentId,
          payload: values,
        });
      } else if (dialogMode === 'activate') {
        await activateMutation.mutateAsync({
          enrollmentId: selectedEnrollment.enrollmentId,
          payload: values,
        });
      }

      closeDialog();
    } catch (mutationError) {
      setDialogError(
        getErrorMessage(
          mutationError,
          dialogMode === 'deactivate'
            ? 'Unable to deactivate enrollment.'
            : 'Unable to activate enrollment.',
        ),
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">
            {isCoachView && coachSportName
              ? `${coachSportName} Students`
              : 'Enrollments'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isCoachView
              ? `All students enrolled in ${coachSportName ?? 'your sport'}, with their fee status. You can activate or deactivate an enrollment (extend validity is Super Admin only).`
              : 'All student enrollments with their sport, dates, and fee status.'}
          </p>
      </div>

      <EnrollmentFilters
        filters={draftFilters}
        sports={sports}
        showSportFilter={!isCoachView}
        assignedSportsId={coachSportsId ?? undefined}
        onChange={setDraftFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        exportAction={exportButton}
      />

      <Card>
        <CardHeader>
          <CardTitle>Enrollment List</CardTitle>
          <CardDescription>
            {totalEnrollments > 0
              ? `${totalEnrollments} total enrollment${totalEnrollments === 1 ? '' : 's'} found`
              : 'No enrollments match the current filters.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {sportSummary ? (
            <p className="alert-info">
              Current page by sport: {sportSummary}
            </p>
          ) : null}

          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading enrollments...</p>
          ) : null}

          {isError ? (
            <p className="text-destructive text-sm">
              {error instanceof Error ? error.message : 'Failed to load enrollments'}
            </p>
          ) : null}

          {enrollments.length > 0 && data?.meta ? (
            <>
              <EnrollmentsTable
                enrollments={enrollments}
                page={data.meta.page}
                limit={data.meta.limit}
                selectedEnrollmentId={selectedEnrollment?.enrollmentId ?? null}
                canManage={canManageEnrollmentActions}
                onExtend={(enrollment) => openDialog('extend', enrollment)}
                onDeactivate={(enrollment) => openDialog('deactivate', enrollment)}
                onActivate={(enrollment) => openDialog('activate', enrollment)}
              />
              <EnrollmentsPagination
                meta={data.meta}
                onPageChange={handlePageChange}
              />
            </>
          ) : null}

          {!isLoading && !isError && enrollments.length === 0 ? (
            <p className="text-muted-foreground text-sm">No enrollments found.</p>
          ) : null}
        </CardContent>
      </Card>

      <ExtendEnrollmentDialog
        enrollment={dialogMode === 'extend' ? selectedEnrollment : null}
        open={dialogMode === 'extend' && isDialogOpen}
        isSubmitting={extendEndDateMutation.isPending}
        errorMessage={dialogMode === 'extend' ? dialogError : null}
        onOpenChange={(open) => {
          if (!open) {
            closeDialog();
          }
        }}
        onSubmit={handleExtendSubmit}
      />

      <EnrollmentStatusDialog
        enrollment={
          dialogMode === 'deactivate' || dialogMode === 'activate'
            ? selectedEnrollment
            : null
        }
        mode={
          dialogMode === 'deactivate' || dialogMode === 'activate'
            ? dialogMode
            : null
        }
        open={
          (dialogMode === 'deactivate' || dialogMode === 'activate') &&
          isDialogOpen
        }
        isSubmitting={
          deactivateMutation.isPending || activateMutation.isPending
        }
        errorMessage={
          dialogMode === 'deactivate' || dialogMode === 'activate'
            ? dialogError
            : null
        }
        onOpenChange={(open) => {
          if (!open) {
            closeDialog();
          }
        }}
        onSubmit={handleStatusSubmit}
      />
    </div>
  );
}
