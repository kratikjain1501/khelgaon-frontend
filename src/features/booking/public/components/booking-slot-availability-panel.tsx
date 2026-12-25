import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Clock } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/client';
import { getBookingSports } from '@/lib/api/booking/booking-sports';
import { getBookingSportsSubCategories } from '@/lib/api/booking/booking-sports-sub-categories';
import { getPublicBookingSlots } from '@/lib/api/booking/booking-slots';
import {
  formatBookingDateInputValue,
  formatPublicSlotLabel,
} from '@/lib/format/booking-slot';
import { cn } from '@/lib/utils';
import { BookingSlotPricingSummary } from '@/features/booking/public/components/booking-slot-pricing-summary';

export type BookingSlotPickerState = {
  sportsId: string;
  categoryId: string;
  bookingDate: string;
  slotId: string;
};

type BookingSlotAvailabilityPanelProps = {
  value: BookingSlotPickerState;
  onChange: (patch: Partial<BookingSlotPickerState>) => void;
  layout?: 'page' | 'compact';
};

export function BookingSlotAvailabilityPanel({
  value,
  onChange,
  layout = 'page',
}: BookingSlotAvailabilityPanelProps) {
  const { data: sports = [], isLoading: sportsLoading } = useQuery({
    queryKey: ['public-booking-sports'],
    queryFn: getBookingSports,
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['public-booking-sub-categories'],
    queryFn: getBookingSportsSubCategories,
  });

  const filteredCategories = useMemo(
    () =>
      subCategories.filter(
        (category) => String(category.sportsId) === value.sportsId,
      ),
    [subCategories, value.sportsId],
  );

  const requiresSubCategory = filteredCategories.length > 0;

  const canLoadSlots =
    Boolean(value.sportsId) &&
    Boolean(value.bookingDate) &&
    (!requiresSubCategory || Boolean(value.categoryId));

  const {
    data: availableSlots = [],
    isLoading: slotsLoading,
    isError: slotsError,
    error: slotsQueryError,
  } = useQuery({
    queryKey: [
      'public-booking-slots',
      value.sportsId,
      requiresSubCategory ? value.categoryId : 'none',
      value.bookingDate,
    ],
    queryFn: () =>
      getPublicBookingSlots(
        Number(value.sportsId),
        requiresSubCategory && value.categoryId
          ? Number(value.categoryId)
          : null,
        value.bookingDate,
      ),
    enabled: canLoadSlots,
    retry: 2,
    staleTime: 0,
  });

  const gridClass =
    layout === 'page'
      ? 'grid gap-5 sm:grid-cols-2'
      : 'grid gap-4 sm:grid-cols-2';

  const selectedSlot =
    availableSlots.find((slot) => String(slot.slotId) === value.slotId) ?? null;

  return (
    <div className="space-y-6">
      <div className={gridClass}>
        <div className="space-y-2">
          <Label htmlFor="availability-sport">Sport</Label>
          <select
            id="availability-sport"
            className="flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"
            disabled={sportsLoading || sports.length === 0}
            value={value.sportsId}
            onChange={(event) =>
              onChange({
                sportsId: event.target.value,
                categoryId: '',
                slotId: '',
              })
            }
          >
            <option value="">Select sport</option>
            {sports.map((sport) => (
              <option key={sport.sportsId} value={sport.sportsId}>
                {sport.sportsName}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="availability-date">Date</Label>
          <Input
            id="availability-date"
            type="date"
            min={formatBookingDateInputValue(new Date())}
            value={value.bookingDate}
            onChange={(event) =>
              onChange({
                bookingDate: event.target.value,
                slotId: '',
              })
            }
          />
        </div>
      </div>

      {requiresSubCategory ? (
        <div className="space-y-2">
          <Label htmlFor="availability-category">Sub-category</Label>
          <select
            id="availability-category"
            className="flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"
            value={value.categoryId}
            onChange={(event) =>
              onChange({
                categoryId: event.target.value,
                slotId: '',
              })
            }
          >
            <option value="">Select sub-category</option>
            {filteredCategories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.categoryName}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="text-primary size-5 shrink-0" />
          <h3 className="text-lg font-bold text-foreground">Available slots</h3>
        </div>

        {!value.sportsId || !value.bookingDate ? (
          <p className="text-muted-foreground text-sm">
            Select a sport and date to see open time slots.
          </p>
        ) : null}

        {requiresSubCategory && value.sportsId && value.bookingDate && !value.categoryId ? (
          <p className="text-sm text-amber-800">
            Select a sub-category to load slots for this sport.
          </p>
        ) : null}

        {canLoadSlots && slotsLoading ? (
          <p className="text-muted-foreground text-sm">Loading slots…</p>
        ) : null}

        {canLoadSlots && slotsError ? (
          <p className="text-destructive text-sm">
            {slotsQueryError instanceof ApiError
              ? slotsQueryError.message
              : 'Unable to load slots. Please try again.'}
          </p>
        ) : null}

        {canLoadSlots && !slotsLoading && !slotsError && availableSlots.length === 0 ? (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            No slots are free for this sport and date. Try another date or contact
            the office.
          </p>
        ) : null}

        {canLoadSlots && availableSlots.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {availableSlots.map((slot) => {
              const selected = value.slotId === String(slot.slotId);

              return (
                <li key={slot.slotId}>
                  <button
                    type="button"
                    className={cn(
                      'flex w-full flex-col items-start gap-1 rounded-xl border px-4 py-3 text-left text-sm transition',
                      selected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                        : 'border-border bg-card hover:border-primary/40',
                    )}
                    onClick={() => onChange({ slotId: String(slot.slotId) })}
                  >
                    <span className="font-semibold text-foreground">
                      {formatPublicSlotLabel(slot)}
                    </span>
                    <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                      <CalendarDays className="size-3.5" />
                      {value.bookingDate}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}

        <BookingSlotPricingSummary
          sportsId={value.sportsId}
          categoryId={value.categoryId}
          requiresSubCategory={requiresSubCategory}
          slotId={value.slotId}
          selectedSlot={selectedSlot}
        />
      </div>
    </div>
  );
}

export function isSlotPickerReadyForBooking(
  value: BookingSlotPickerState,
  requiresSubCategory: boolean,
  availableSlotCount: number,
) {
  if (!value.sportsId || !value.bookingDate) {
    return false;
  }

  if (requiresSubCategory && !value.categoryId) {
    return false;
  }

  if (availableSlotCount === 0) {
    return false;
  }

  return Boolean(value.slotId);
}