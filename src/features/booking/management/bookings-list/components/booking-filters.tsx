import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BookingSport } from '@/lib/api/booking/booking-sports';
import type { AdminBookingsQuery } from '@/lib/api/booking/bookings';
import type { WorkflowAction } from '@/lib/api/workflow-actions';
import { digitsOnly, MOBILE_NO_LENGTH } from '@/lib/validation/identity';

export type BookingFiltersState = AdminBookingsQuery;

type BookingFiltersProps = {
  filters: BookingFiltersState;
  sports: BookingSport[];
  workflowActions: WorkflowAction[];
  onChange: (filters: BookingFiltersState) => void;
  onApply: () => void;
  onReset: () => void;
};

export function BookingFilters({
  filters,
  sports,
  workflowActions,
  onChange,
  onApply,
  onReset,
}: BookingFiltersProps) {
  const updateFilter = <K extends keyof BookingFiltersState>(
    key: K,
    value: BookingFiltersState[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">Search & Filters</h3>
        <p className="text-muted-foreground text-sm">
          Filter bookings by student name, mobile, sport, booking date, and status.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <FilterField label="Student Name">
          <Input
            placeholder="Search by name"
            value={filters.name ?? ''}
            onChange={(event) => updateFilter('name', event.target.value)}
          />
        </FilterField>

        <FilterField label="Mobile Number">
          <Input
            placeholder="10-digit mobile number"
            inputMode="numeric"
            maxLength={MOBILE_NO_LENGTH}
            value={filters.mobileNo ?? ''}
            onChange={(event) =>
              updateFilter(
                'mobileNo',
                digitsOnly(event.target.value, MOBILE_NO_LENGTH),
              )
            }
          />
        </FilterField>

        <FilterField label="Booking Sport">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            value={filters.sportsId ? String(filters.sportsId) : ''}
            onChange={(event) =>
              updateFilter(
                'sportsId',
                event.target.value ? Number(event.target.value) : undefined,
              )
            }
          >
            <option value="">All sports</option>
            {sports.map((sport) => (
              <option key={sport.sportsId} value={sport.sportsId}>
                {sport.sportsName}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Status">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            value={filters.status !== undefined ? String(filters.status) : ''}
            onChange={(event) =>
              updateFilter(
                'status',
                event.target.value === ''
                  ? undefined
                  : Number(event.target.value),
              )
            }
          >
            <option value="">All statuses</option>
            {workflowActions.map((action) => (
              <option key={action.id} value={action.id}>
                {action.name}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Booking Date From">
          <Input
            type="date"
            value={filters.bookingDateFrom ?? ''}
            onChange={(event) =>
              updateFilter('bookingDateFrom', event.target.value || undefined)
            }
          />
        </FilterField>

        <FilterField label="Booking Date To">
          <Input
            type="date"
            value={filters.bookingDateTo ?? ''}
            onChange={(event) =>
              updateFilter('bookingDateTo', event.target.value || undefined)
            }
          />
        </FilterField>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={onApply}>
          Apply Filters
        </Button>
        <Button type="button" variant="outline" onClick={onReset}>
          Reset
        </Button>
      </div>
    </div>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
