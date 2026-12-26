import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  RoleFormPanel,
  type RoleFormValues,
} from '@/features/roles/components/role-form-panel';
import { RolesTable } from '@/features/roles/components/roles-table';
import {
  useCreateRole,
  useDeleteRole,
  useRoles,
  useUpdateRole,
} from '@/features/roles/hooks/use-roles';
import { confirmDelete } from '@/lib/confirm';
import { scrollToCrudForm } from '@/lib/crud-form';
import type { Role } from '@/lib/api/roles';
import { INITIAL_PHASE_LOCK_MASTER_DATA } from '@/lib/config/initial-phase';

export function RolesPage() {
  const { data: roles, isLoading, isError, error } = useRoles();
  const createRoleMutation = useCreateRole();
  const updateRoleMutation = useUpdateRole();
  const deleteRoleMutation = useDeleteRole();

  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRoleId, setDeletingRoleId] = useState<number | null>(null);

  const isEditMode = editingRole !== null;
  const isSubmitting =
    createRoleMutation.isPending || updateRoleMutation.isPending;

  const handleCreate = async (values: RoleFormValues) => {
    await createRoleMutation.mutateAsync({
      roleName: values.roleName,
      isActive: Number(values.isActive),
    });
  };

  const handleUpdate = async (values: RoleFormValues) => {
    if (!editingRole) {
      return;
    }

    await updateRoleMutation.mutateAsync({
      id: editingRole.roleId,
      payload: {
        roleName: values.roleName,
        isActive: Number(values.isActive),
      },
    });
    setEditingRole(null);
  };

  const handleDelete = async (role: Role) => {
    const confirmed = await confirmDelete({
      itemName: role.roleName,
      entityLabel: 'role',
      description:
        'This cannot be undone. Deletion fails if the role is linked to other records.',
    });

    if (!confirmed) {
      return;
    }

    setDeletingRoleId(role.roleId);

    try {
      await deleteRoleMutation.mutateAsync(role.roleId);

      if (editingRole?.roleId === role.roleId) {
        setEditingRole(null);
      }
    } finally {
      setDeletingRoleId(null);
    }
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    scrollToCrudForm();
  };

  const handleCancelEdit = () => {
    setEditingRole(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Roles</h1>
        <p className="text-muted-foreground text-sm">
          {INITIAL_PHASE_LOCK_MASTER_DATA
            ? 'Initial phase: system roles are fixed. You can update active status only.'
            : 'Create, view, update, and delete roles for the Khelgaon system.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {INITIAL_PHASE_LOCK_MASTER_DATA && !isEditMode ? (
          <Card>
            <CardHeader>
              <CardTitle>Roles locked</CardTitle>
              <CardDescription>
                New roles cannot be added during the initial phase. Select Edit
                on a role to change its active status.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <RoleFormPanel
            mode={isEditMode ? 'edit' : 'create'}
            editingRole={editingRole}
            isSubmitting={isSubmitting}
            onSubmit={isEditMode ? handleUpdate : handleCreate}
            onCancelEdit={isEditMode ? handleCancelEdit : undefined}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle>Existing Roles</CardTitle>
            <CardDescription>
              {INITIAL_PHASE_LOCK_MASTER_DATA
                ? 'Seeded roles for the initial launch.'
                : 'All active roles. Delete removes the record when it is not linked elsewhere.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Loading roles...</p>
            ) : null}

            {isError ? (
              <p className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Failed to load roles'}
              </p>
            ) : null}

            {roles?.length ? (
              <RolesTable
                roles={roles}
                editingRoleId={editingRole?.roleId ?? null}
                deletingRoleId={deletingRoleId}
                onEdit={handleEdit}
                allowDelete={!INITIAL_PHASE_LOCK_MASTER_DATA}
                onDelete={
                  INITIAL_PHASE_LOCK_MASTER_DATA ? undefined : handleDelete
                }
              />
            ) : null}

            {!isLoading && !isError && roles?.length === 0 ? (
              <p className="text-muted-foreground text-sm">No roles found.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
