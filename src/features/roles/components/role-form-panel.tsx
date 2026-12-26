import { zodResolver } from '@hookform/resolvers/zod';
import { PencilLine, Shield } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isSystemSeededRole, type Role } from '@/lib/api/roles';
import {
  isActiveField,
  roleNameField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const roleFormSchema = z.object({
  roleName: roleNameField,
  isActive: isActiveField,
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;

type RoleFormPanelProps = {
  mode: 'create' | 'edit';
  editingRole: Role | null;
  isSubmitting: boolean;
  onSubmit: (values: RoleFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function RoleFormPanel({
  mode: _mode,
  editingRole,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: RoleFormPanelProps) {
  const isEditMode = editingRole !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      roleName: '',
      isActive: '1',
    },
  });

  useEffect(() => {
    if (editingRole) {
      reset({
        roleName: editingRole.roleName,
        isActive: editingRole.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      roleName: '',
      isActive: '1',
    });
  }, [editingRole, reset]);

  const isProtectedRole =
    editingRole !== null && isSystemSeededRole(editingRole.roleName);

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <Shield className="size-5" />
          )}
          {isEditMode ? 'Edit Role' : 'Create Role'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update role details. Built-in role names are locked.'
            : 'Add a new role that can be assigned to users later.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="roleName">Role Name</Label>
            <Input
              id="roleName"
              placeholder="e.g. Coach, Manager"
              maxLength={VALIDATION.ROLE_NAME.MAX}
              disabled={isProtectedRole}
              {...register('roleName')}
            />
            {errors.roleName ? (
              <p className="text-destructive text-sm">{errors.roleName.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="isActive">Status</Label>
            <select
              id="isActive"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('isActive')}
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                  ? 'Update'
                  : 'Create Role'}
            </Button>

            {isEditMode && onCancelEdit ? (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
