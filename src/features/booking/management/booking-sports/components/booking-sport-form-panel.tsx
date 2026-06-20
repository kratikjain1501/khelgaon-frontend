import { zodResolver } from '@hookform/resolvers/zod';
import { Dumbbell, PencilLine } from 'lucide-react';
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
import type { BookingSport } from '@/lib/api/booking/booking-sports';
import {
  isActiveField,
  sportsNameField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const bookingSportFormSchema = z.object({
  sportsName: sportsNameField,
  isActive: isActiveField,
});

export type BookingSportFormValues = z.infer<typeof bookingSportFormSchema>;

type BookingSportFormPanelProps = {
  mode: 'create' | 'edit';
  editingSport: BookingSport | null;
  isSubmitting: boolean;
  onSubmit: (values: BookingSportFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function BookingSportFormPanel({
  mode: _mode,
  editingSport,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: BookingSportFormPanelProps) {
  const isEditMode = editingSport !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingSportFormValues>({
    resolver: zodResolver(bookingSportFormSchema),
    defaultValues: {
      sportsName: '',
      isActive: '1',
    },
  });

  useEffect(() => {
    if (editingSport) {
      reset({
        sportsName: editingSport.sportsName,
        isActive: editingSport.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      sportsName: '',
      isActive: '1',
    });
  }, [editingSport, reset]);

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <Dumbbell className="size-5" />
          )}
          {isEditMode ? 'Edit Booking Sport' : 'Create Booking Sport'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update booking sport name or status.'
            : 'Add a new sport available for facility bookings.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="sportsName">Sport Name</Label>
            <Input
              id="sportsName"
              placeholder="e.g. Swimming, Kabaddi"
              maxLength={VALIDATION.SPORTS_NAME.MAX}
              {...register('sportsName')}
            />
            {errors.sportsName ? (
              <p className="text-destructive text-sm">
                {errors.sportsName.message}
              </p>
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
                  : 'Create Sport'}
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
