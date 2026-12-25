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
import { UsersTable } from '@/features/user-management/components/users-table';
import { useAdminUsers } from '@/features/user-management/hooks/use-admin-users';
import {
  useActivateUser,
  useCreateUser,
  useDeactivateUser,
  useDeleteUser,
  useUpdateUser,
} from '@/features/user-management/hooks/use-user-actions';
import { useRoles } from '@/features/roles/hooks/use-roles';
import { useSportsList } from '@/features/sports-management/hooks/use-sports';
import { COACH_ROLE } from '@/lib/auth/permissions';
import { uploadAdminMedia } from '@/lib/api/media';
import type { Role } from '@/lib/api/roles';
import type { AdminUserRecord } from '@/lib/api/users';
import { confirmDeactivate, confirmDelete } from '@/lib/confirm';
import { useAuthStore } from '@/stores/auth.store';

const DEFAULT_LIMIT = 20;

const emptyFilters: UserFiltersState = {
  page: 1,
  limit: DEFAULT_LIMIT,
  status: 'all',
};

function buildUserPayload(values: UserFormValues, roles: Role[]) {
  const selectedRole = roles.find((role) => String(role.roleId) === values.roleId);
  const payload = {
    aadharNo: values.aadharNo.trim(),
    mobileNo: values.mobileNo.trim(),
    name: values.name.trim(),
    roleId: Number(values.roleId),
  };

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
  const { data: roles = [] } = useRoles();
  const { data: sports = [] } = useSportsList();
  const [draftFilters, setDraftFilters] = useState<UserFiltersState>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<UserFiltersState>(emptyFilters);
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);

  const { data, isLoading, isError, error } = useAdminUsers(appliedFilters);
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const activateUserMutation = useActivateUser();
  const deactivateUserMutation = useDeactivateUser();
  const deleteUserMutation = useDeleteUser();

  const users = data?.data ?? [];
  const totalUsers = data?.meta?.total ?? 0;
  const isFormOpen = formMode !== null;
  const isActionPending =
    createUserMutation.isPending ||
    updateUserMutation.isPending ||
    activateUserMutation.isPending ||
    deactivateUserMutation.isPending ||
    deleteUserMutation.isPending;

  const closeForm = () => {
    setFormMode(null);
    setSelectedUser(null);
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
    coachPhotoFile: File | null,
  ) => {
    const activeRoles = roles.filter((role) => role.isActive === 1);
    const payload = buildUserPayload(values, activeRoles);
    const selectedRole = activeRoles.find(
      (role) => String(role.roleId) === values.roleId,
    );

    if (selectedRole?.roleName === COACH_ROLE && coachPhotoFile) {
      const uploaded = await uploadAdminMedia(coachPhotoFile, 'coach');
      await createUserMutation.mutateAsync({
        ...payload,
        photoUrl: uploaded.url,
      });
    } else {
      await createUserMutation.mutateAsync(payload);
    }

    closeForm();
  };

  const handleEditSubmit = async (
    values: UserFormValues,
    _coachPhotoFile: File | null = null,
  ) => {
    if (!selectedUser) {
      return;
    }

    const activeRoles = roles.filter((role) => role.isActive === 1);
    await updateUserMutation.mutateAsync({
      userId: selectedUser.userId,
      payload: buildUserPayload(values, activeRoles),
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

  const handleDelete = async (userRecord: AdminUserRecord) => {
    const confirmed = await confirmDelete({
      itemName: userRecord.name,
      entityLabel: 'user',
      description: 'This soft-deletes the user account.',
    });

    if (!confirmed) {
      return;
    }

    await deleteUserMutation.mutateAsync(userRecord.userId);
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
        onChange={setDraftFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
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
                onDelete={handleDelete}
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

      <UserFormDialog
        mode={formMode === 'edit' ? 'edit' : 'create'}
        user={formMode === 'edit' ? selectedUser : null}
        roles={roles.filter((role) => role.isActive === 1)}
        sports={sports}
        open={isFormOpen}
        isSubmitting={createUserMutation.isPending || updateUserMutation.isPending}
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
