import { zodResolver } from '@hookform/resolvers/zod';
import { Clock, PencilLine } from 'lucide-react';
import { useEffect, useMemo } from 'react';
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
import type { BookingSportsSubCategory } from '@/lib/api/booking/booking-sports-sub-categories';
import type { BookingSport } from '@/lib/api/booking/booking-sports';
import type { BookingSlot } from '@/lib/api/booking/booking-slots';
import {
  format12HourTime,
  parseTimeToMinutes,
} from '@/lib/format/booking-time';
import {
  isActiveField,
  slotDescriptionField,
  sportsIdField,
  VALIDATION,
} from '@/lib/validation/crud-validation';

const slotTimeField = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Please select a valid time');

const slotFormSchema = z
  .object({
    description: slotDescriptionField,
    startTime: slotTimeField,
    endTime: slotTimeField,
    sportsId: sportsIdField,
    categoryId: z.string(),
    isActive: isActiveField,
  })
  .superRefine((values, context) => {
    if (
      parseTimeToMinutes(values.endTime) <= parseTimeToMinutes(values.startTime)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End time must be after start time',
        path: ['endTime'],
      });
    }
  });

export type BookingSlotFormValues = z.infer<typeof slotFormSchema>;

export function bookingSlotFormValuesToApiTimes(values: BookingSlotFormValues) {
  return {
    startTime: values.startTime,
    endTime: values.endTime,
  };
}

type BookingSlotFormPanelProps = {
  mode: 'create' | 'edit';
  editingSlot: BookingSlot | null;
  sports: BookingSport[];
  categories: BookingSportsSubCategory[];
  isSubmitting: boolean;
  onSubmit: (values: BookingSlotFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

function TimePickerField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Clock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          id={id}
          type="time"
          step={60}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="bg-background appearance-none pl-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-100"
        />
      </div>
      {value ? (
        <p className="text-muted-foreground text-xs">
          Selected: <span className="font-medium">{format12HourTime(value)}</span>
        </p>
      ) : null}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}

export function BookingSlotFormPanel({
  mode: _mode,
  editingSlot,
  sports,
  categories,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: BookingSlotFormPanelProps) {
  const isEditMode = editingSlot !== null;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingSlotFormValues>({
    resolver: zodResolver(slotFormSchema),
    defaultValues: {
      description: '',
      startTime: '06:00',
      endTime: '07:00',
      sportsId: '',
      categoryId: '',
      isActive: '1',
    },
  });

  const selectedSportsId = watch('sportsId');
  const selectedCategoryId = watch('categoryId');
  const startTime = watch('startTime');
  const endTime = watch('endTime');

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (category) => String(category.sportsId) === selectedSportsId,
      ),
    [categories, selectedSportsId],
  );

  useEffect(() => {
    if (editingSlot) {
      reset({
        description: editingSlot.description,
        startTime: editingSlot.startTime.slice(0, 5),
        endTime: editingSlot.endTime.slice(0, 5),
        sportsId: String(editingSlot.sportsId),
        categoryId: editingSlot.categoryId ? String(editingSlot.categoryId) : '',
        isActive: editingSlot.isActive === 1 ? '1' : '0',
      });
      return;
    }

    reset({
      description: '',
      startTime: '06:00',
      endTime: '07:00',
      sportsId: sports[0] ? String(sports[0].sportsId) : '',
      categoryId: '',
      isActive: '1',
    });
  }, [editingSlot, sports, reset]);

  useEffect(() => {
    if (
      selectedCategoryId &&
      !filteredCategories.some(
        (category) => String(category.categoryId) === selectedCategoryId,
      )
    ) {
      setValue('categoryId', '');
    }
  }, [filteredCategories, selectedCategoryId, setValue]);

  return (
    <Card id="crud-form-panel" className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <Clock className="size-5" />
          )}
          {isEditMode ? 'Edit Booking Slot' : 'Create Booking Slot'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update slot timing, booking sport, or sub-category.'
            : 'Add a time slot for a booking sport or sub-category.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g. Evening Session"
              maxLength={VALIDATION.SLOT_DESCRIPTION.MAX}
              {...register('description')}
            />
            {errors.description ? (
              <p className="text-destructive text-sm">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <TimePickerField
            id="startTime"
            label="Start Time"
            value={startTime}
            error={errors.startTime?.message}
            onChange={(value) =>
              setValue('startTime', value, { shouldValidate: true })
            }
          />

          <TimePickerField
            id="endTime"
            label="End Time"
            value={endTime}
            error={errors.endTime?.message}
            onChange={(value) =>
              setValue('endTime', value, { shouldValidate: true })
            }
          />

          <p className="rounded-md bg-muted/50 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            Click the time field to open the picker. For evening slots use 24-hour
            format in the picker — e.g. select <strong>23:20</strong> for{' '}
            <strong>11:20 PM</strong>.
          </p>

          <div className="space-y-2">
            <Label htmlFor="sportsId">Booking Sport</Label>
            <select
              id="sportsId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('sportsId')}
            >
              {sports.length === 0 ? (
                <option value="">No booking sports available</option>
              ) : (
                sports.map((sport) => (
                  <option key={sport.sportsId} value={sport.sportsId}>
                    {sport.sportsName}
                  </option>
                ))
              )}
            </select>
            {errors.sportsId ? (
              <p className="text-destructive text-sm">{errors.sportsId.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">Sub-Category (optional)</Label>
            <select
              id="categoryId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
              {...register('categoryId')}
            >
              <option value="">None</option>
              {filteredCategories.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>
                  {category.categoryName}
                </option>
              ))}
            </select>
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
            <Button type="submit" disabled={isSubmitting || sports.length === 0}>
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                  ? 'Update'
                  : 'Create Slot'}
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
