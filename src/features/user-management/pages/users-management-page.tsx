import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  UserFormDialog,
  type UserFormValues,
} from '@/features/user-management/components/user-form-dialog';
import {
  UserFilters,
  type UserFiltersState,
} from '@/features/user-management/components/user-filters';
import { UsersPagination } from '@/features/user-management/components/users-pagination';
import { UserPhotoPreviewDialog } from '@/features/user-management/components/user-photo-preview-dialog';
import { UsersTable } from '@/features/user-management/components/users-table';
import { useAdminUsers } from '@/features/user-management/hooks/use-admin-users';
import {
  useActivateUser,
  useCreateUser,
  useDeactivateUser,
  useUpdateUser,
} from '@/features/user-management/hooks/use-user-actions';
import { useRoles } from '@/features/roles/hooks/use-roles';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { SuperAdminCsvExportButton } from '@/components/admin/super-admin-csv-export-button';
import { canExportAdminExcel, COACH_ROLE } from '@/lib/auth/permissions';
import { adminUsersExportPath } from '@/lib/api/users';
import { uploadAdminMedia } from '@/lib/api/media';
import type { Role } from '@/lib/api/roles';
import type { AdminUserRecord, CreateUserRequest } from '@/lib/api/users';
import { ApiError } from '@/lib/api/client';
import { confirmDeactivate } from '@/lib/confirm';
import { useAuthStore } from '@/stores/auth.store';

const DEFAULT_LIMIT = 20;

const emptyFilters: UserFiltersState = {
  page: 1,
  limit: DEFAULT_LIMIT,
  status: 'all',
};

function buildUserPayload(
  values: UserFormValues,
  roles: Role[],
  options?: { sendPostEvenIfEmpty?: boolean },
) {
  const selectedRole = roles.find((role) => String(role.roleId) === values.roleId);
  const post = values.post?.trim() ?? '';
  const payload: CreateUserRequest = {
    aadharNo: values.aadharNo.trim(),
    mobileNo: values.mobileNo.trim(),
    name: values.name.trim(),
    roleId: Number(values.roleId),
  };

  if (post || options?.sendPostEvenIfEmpty) {
    payload.post = post;
  }

  if (selectedRole?.roleName === COACH_ROLE && values.sportsId) {
    return {
      ...payload,
      sportsId: Number(values.sportsId),
    };
  }

  return payload;
}

export function UsersManagementPage() {
  const currentUser = useAuthStore((state) => state.user);
  const showExport = canExportAdminExcel(currentUser);
  const { data: roles = [] } = useRoles();
  const { data: sports = [] } = useSportsList();
  const [draftFilters, setDraftFilters] = useState<UserFiltersState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<UserFiltersState>(emptyFilters);
  const exportButton = showExport ? (
    <SuperAdminCsvExportButton
      path={adminUsersExportPath(appliedFilters)}
      fallbackFilename="users.xlsx"
    />
  ) : null;
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [formSubmitError, setFormSubmitError] = useState<string | null>(null);
  const [photoPreviewUser, setPhotoPreviewUser] =
    useState<AdminUserRecord | null>(null);

  const { data, isLoading, isError, error } = useAdminUsers(appliedFilters);
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const activateUserMutation = useActivateUser();
  const deactivateUserMutation = useDeactivateUser();
  const users = data?.data ?? [];
  const totalUsers = data?.meta?.total ?? 0;
  const isFormOpen = formMode !== null;
  const isActionPending =
    createUserMutation.isPending ||
    updateUserMutation.isPending ||
    activateUserMutation.isPending ||
    deactivateUserMutation.isPending;

  const closeForm = () => {
    setFormMode(null);
    setSelectedUser(null);
    setFormSubmitError(null);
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

  const handleCreateSubmit = async (
    values: UserFormValues,
    profilePhotoFile: File | null,
  ) => {
    setFormSubmitError(null);

    try {
      const activeRoles = roles.filter((role) => role.isActive === 1);
      const payload = buildUserPayload(values, activeRoles);
      const selectedRole = activeRoles.find(
        (role) => String(role.roleId) === values.roleId,
      );

      if (profilePhotoFile) {
        const uploadPurpose =
          selectedRole?.roleName === COACH_ROLE ? 'coach' : 'member';
        const uploaded = await uploadAdminMedia(
          profilePhotoFile,
          uploadPurpose,
        );
        await createUserMutation.mutateAsync({
          ...payload,
          photoUrl: uploaded.url,
        });
      } else {
        await createUserMutation.mutateAsync(payload);
      }

      closeForm();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Unable to save the user. Please try again.';
      setFormSubmitError(message);
    }
  };

  const handleEditSubmit = async (
    values: UserFormValues,
    _profilePhotoFile: File | null = null,
  ) => {
    if (!selectedUser) {
      return;
    }

    const activeRoles = roles.filter((role) => role.isActive === 1);
    await updateUserMutation.mutateAsync({
      userId: selectedUser.userId,
      payload: buildUserPayload(values, activeRoles, {
        sendPostEvenIfEmpty: true,
      }),
    });
    closeForm();
  };

  const handleActivate = async (userRecord: AdminUserRecord) => {
    await activateUserMutation.mutateAsync(userRecord.userId);
  };

  const handleDeactivate = async (userRecord: AdminUserRecord) => {
    const confirmed = await confirmDeactivate(userRecord.name);

    if (!confirmed) {
      return;
    }

    await deactivateUserMutation.mutateAsync(userRecord.userId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="ui-page-title">Users</h1>
          <p className="text-muted-foreground text-sm">
            Manage user accounts, roles, and active status.
          </p>
        </div>

        <Button type="button" onClick={() => setFormMode('create')}>
            <Plus className="size-4" />
          Add User
        </Button>
      </div>

      <UserFilters
        filters={draftFilters}
        roles={roles}
        onChange={setDraftFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        exportAction={exportButton}
      />

      <Card>
        <CardHeader>
          <CardTitle>User List</CardTitle>
          <CardDescription>
            {totalUsers > 0
              ? `${totalUsers} total user${totalUsers === 1 ? '' : 's'} found`
              : 'No users match the current filters.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading users...</p>
          ) : null}

          {isError ? (
            <p className="text-destructive text-sm">
              {error instanceof Error ? error.message : 'Failed to load users'}
            </p>
          ) : null}

          {users.length > 0 && data?.meta ? (
            <>
              <UsersTable
                users={users}
                page={data.meta.page}
                limit={data.meta.limit}
                currentUserId={currentUser?.id ?? null}
                onEdit={(userRecord) => {
                  setSelectedUser(userRecord);
                  setFormMode('edit');
                }}
                onActivate={handleActivate}
                onDeactivate={handleDeactivate}
                onPhotoPreview={setPhotoPreviewUser}
                isActionPending={isActionPending}
              />
              <UsersPagination meta={data.meta} onPageChange={handlePageChange} />
            </>
          ) : null}

          {!isLoading && !isError && users.length === 0 ? (
            <p className="text-muted-foreground text-sm">No users found.</p>
          ) : null}
        </CardContent>
      </Card>

      <UserPhotoPreviewDialog
        user={photoPreviewUser}
        open={photoPreviewUser !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPhotoPreviewUser(null);
          }
        }}
      />

      <UserFormDialog
        mode={formMode === 'edit' ? 'edit' : 'create'}
        user={formMode === 'edit' ? selectedUser : null}
        roles={roles.filter((role) => role.isActive === 1)}
        sports={sports}
        open={isFormOpen}
        isSubmitting={createUserMutation.isPending || updateUserMutation.isPending}
        submitError={formSubmitError}
        onOpenChange={(open) => {
          if (!open) {
            closeForm();
          }
        }}
        onSubmit={formMode === 'edit' ? handleEditSubmit : handleCreateSubmit}
      />
    </div>
  );
}
