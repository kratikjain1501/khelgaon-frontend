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
import type { Sport } from '@/lib/api/sports';
import {
  capacityField,
  isActiveField,
  registrationFeeField,
  sportsNameField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const sportFormSchema = z.object({
  sportsName: sportsNameField,
  capacity: capacityField,
  registrationFee: registrationFeeField,
  imageUrl: z.string().trim().max(2048).optional(),
  isActive: isActiveField,
});

export type SportFormValues = z.infer<typeof sportFormSchema>;

type SportFormPanelProps = {
  mode: 'create' | 'edit';
  editingSport: Sport | null;
  isSubmitting: boolean;
  onSubmit: (values: SportFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function SportFormPanel({
  mode: _mode,
  editingSport,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: SportFormPanelProps) {
  const isEditMode = editingSport !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SportFormValues>({
    resolver: zodResolver(sportFormSchema),
    defaultValues: {
      sportsName: '',
      capacity: 1,
      registrationFee: '0',
      imageUrl: '',
      isActive: '1',
    },
  });

  useEffect(() => {
    if (editingSport) {
      reset({
        sportsName: editingSport.sportsName,
        capacity: editingSport.capacity,
        registrationFee: editingSport.registrationFee,
        imageUrl: editingSport.imageUrl ?? '',
        isActive: editingSport.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      sportsName: '',
      capacity: 1,
      registrationFee: '0',
      imageUrl: '',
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
          {isEditMode ? 'Edit Sport' : 'Create Sport'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update sport name, capacity, registration fee, or status.'
            : 'Add a new sport offered at Khelgaon.'}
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
            <Label htmlFor="capacity">Capacity</Label>
            <Input
              id="capacity"
              type="number"
              placeholder="e.g. 50"
              min={VALIDATION.CAPACITY.MIN}
              max={VALIDATION.CAPACITY.MAX}
              {...register('capacity', { valueAsNumber: true })}
            />
            {errors.capacity ? (
              <p className="text-destructive text-sm">{errors.capacity.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="registrationFee">Registration Fee (Rs)</Label>
            <Input
              id="registrationFee"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 50.00"
              {...register('registrationFee')}
            />
            {errors.registrationFee ? (
              <p className="text-destructive text-sm">
                {errors.registrationFee.message}
              </p>
            ) : null}
            <p className="text-muted-foreground text-xs">
              One-time form or registration fee for this sport. Use 0 if not
              applicable.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Sport image URL</Label>
            <Input
              id="imageUrl"
              type="url"
              placeholder="https://example.com/sport.jpg"
              {...register('imageUrl')}
            />
            <p className="text-muted-foreground text-xs">
              Paste a public image link (e.g. Google Drive direct view URL).
            </p>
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
