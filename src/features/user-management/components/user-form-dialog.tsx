import { useEffect, useMemo, useState } from 'react';
import { PhotoUploadField } from '@/components/media/photo-upload-field';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ADMIN_ASSIGNABLE_ROLE_NAMES,
  COACH_ROLE,
} from '@/lib/auth/permissions';
import type { Role } from '@/lib/api/roles';
import type { Sport } from '@/lib/api/sports';
import type { AdminUserRecord } from '@/lib/api/users';
import {
  AADHAR_NO_LENGTH,
  aadharNoField,
  digitsOnlyField,
  MOBILE_NO_LENGTH,
  mobileNoField,
} from '@/lib/validation/identity';

const userFormSchema = z.object({
  aadharNo: aadharNoField,
  mobileNo: mobileNoField,
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  roleId: z.string().min(1, 'Please select a role'),
  sportsId: z.string().optional(),
  post: z.string().trim().max(80, 'Post must be at most 80 characters').optional(),
});

export type UserFormValues = z.infer<typeof userFormSchema>;

type UserFormDialogProps = {
  mode: 'create' | 'edit';
  user: AdminUserRecord | null;
  roles: Role[];
  sports: Sport[];
  open: boolean;
  isSubmitting: boolean;
  submitError?: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: UserFormValues, coachPhotoFile: File | null) => void;
};

export function UserFormDialog({
  mode,
  user,
  roles,
  sports,
  open,
  isSubmitting,
  submitError,
  onOpenChange,
  onSubmit,
}: UserFormDialogProps) {
  const assignableRoles = useMemo(
    () =>
      roles.filter((role) =>
        ADMIN_ASSIGNABLE_ROLE_NAMES.includes(
          role.roleName as (typeof ADMIN_ASSIGNABLE_ROLE_NAMES)[number],
        ),
      ),
    [roles],
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      aadharNo: '',
      mobileNo: '',
      name: '',
      roleId: '',
      sportsId: '',
      post: '',
    },
  });

  const selectedRoleId = useWatch({ control, name: 'roleId' });
  const selectedSportsId = useWatch({ control, name: 'sportsId' });
  const selectedRole = assignableRoles.find(
    (role) => String(role.roleId) === selectedRoleId,
  );
  const isCoachRoleSelected = selectedRole?.roleName === COACH_ROLE;
  const coachSportMissing = isCoachRoleSelected && !selectedSportsId;
  const [coachPhotoFile, setCoachPhotoFile] = useState<File | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    reset({
      aadharNo: user?.aadharNo ?? '',
      mobileNo: user?.mobileNo ?? '',
      name: user?.name ?? '',
      roleId: user?.roleId ? String(user.roleId) : '',
      sportsId: user?.sportsId ? String(user.sportsId) : '',
      post: user?.post ?? '',
    });
    setCoachPhotoFile(null);
  }, [mode, open, reset, user]);

  const handleFormSubmit = handleSubmit((values) => {
    if (isCoachRoleSelected && !values.sportsId?.trim()) {
      return;
    }

    onSubmit(values, mode === 'create' && isCoachRoleSelected ? coachPhotoFile : null);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90vh,40rem)] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-2">
          <DialogTitle>{mode === 'create' ? 'Add User' : 'Edit User'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Assign Coach, Super Admin, or Member. Coaches must be linked to one sport.'
              : `Update details for ${user?.name ?? 'the selected user'}.`}
          </DialogDescription>
        </DialogHeader>

        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={handleFormSubmit}
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-2">
            <Field label="Aadhar Number" error={errors.aadharNo?.message}>
              <Input
                placeholder="12-digit Aadhar number"
                {...digitsOnlyField(register('aadharNo'), AADHAR_NO_LENGTH)}
              />
            </Field>

            <Field label="Mobile Number" error={errors.mobileNo?.message}>
              <Input
                placeholder="10-digit mobile number"
                {...digitsOnlyField(register('mobileNo'), MOBILE_NO_LENGTH)}
              />
            </Field>

            <Field label="Name" error={errors.name?.message}>
              <Input placeholder="Full name" {...register('name')} />
            </Field>

            <Field
              label="Post (optional)"
              error={errors.post?.message}
            >
              <Input
                placeholder="e.g. Captain — shown on ID card when set"
                {...register('post')}
              />
            </Field>

            <Field label="Role" error={errors.roleId?.message}>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                {...register('roleId')}
              >
                <option value="">Select role</option>
                {assignableRoles.map((role) => (
                  <option key={role.roleId} value={role.roleId}>
                    {role.roleName}
                  </option>
                ))}
              </select>
            </Field>

            {isCoachRoleSelected ? (
              <Field
                label="Assigned Sport"
                error={
                  errors.sportsId?.message ??
                  (coachSportMissing ? 'Sport is required for Coach' : undefined)
                }
              >
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                  {...register('sportsId')}
                >
                  <option value="">Select sport</option>
                  {sports.map((sport) => (
                    <option key={sport.sportsId} value={sport.sportsId}>
                      {sport.sportsName}
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}

            {mode === 'create' && isCoachRoleSelected ? (
              <PhotoUploadField
                id="coach-photo"
                label="Coach photo (optional)"
                onFileSelected={async (file) => {
                  setCoachPhotoFile(file);
                }}
              />
            ) : null}

            {submitError ? (
              <p className="text-destructive text-sm" role="alert">
                {submitError}
              </p>
            ) : null}
          </div>

          <DialogFooter className="bg-background shrink-0 border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : mode === 'create'
                  ? 'Add User'
                  : 'Update'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}