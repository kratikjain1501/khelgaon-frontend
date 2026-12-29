import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEnrollmentFilterSlots } from '@/features/enrollment-management/hooks/use-enrollment-filter-slots';
import type { Sport } from '@/lib/api/sports';
import type { AdminEnrollmentsQuery } from '@/lib/api/enrollment';
import { AADHAR_NO_LENGTH, digitsOnly } from '@/lib/validation/identity';

export type EnrollmentFiltersState = AdminEnrollmentsQuery;

type EnrollmentFiltersProps = {
  filters: EnrollmentFiltersState;
  sports: Sport[];
  showSportFilter?: boolean;
  /** Coach view: sport is fixed; slots load for this sport without a sport dropdown. */
  assignedSportsId?: number;
  onChange: (filters: EnrollmentFiltersState) => void;
  onApply: () => void;
  onReset: () => void;
  exportAction?: ReactNode;
};

export function EnrollmentFilters({
  filters,
  sports,
  showSportFilter = true,
  assignedSportsId,
  onChange,
  onApply,
  onReset,
  exportAction,
}: EnrollmentFiltersProps) {
  const sportIdForSlots = showSportFilter ? filters.sportsId : assignedSportsId;
  const { data: slotOptions = [], isFetching: slotsLoading } =
    useEnrollmentFilterSlots(sportIdForSlots);

  const updateFilter = <K extends keyof EnrollmentFiltersState>(
    key: K,
    value: EnrollmentFiltersState[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  const slotSelectDisabled = sportIdForSlots == null;

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">Search & Filters</h3>
        <p className="text-muted-foreground text-sm">
          {showSportFilter
            ? 'Filter by student, Aadhar, sport, slot, and date ranges.'
            : 'Filter by student, Aadhar, slot, and date ranges for your assigned sport.'}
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

        <FilterField label="Aadhar Number">
          <Input
            inputMode="numeric"
            maxLength={AADHAR_NO_LENGTH}
            placeholder="12-digit Aadhar number"
            value={filters.aadharNo ?? ''}
            onChange={(event) =>
              updateFilter(
                'aadharNo',
                digitsOnly(event.target.value, AADHAR_NO_LENGTH),
              )
            }
          />
        </FilterField>

        {showSportFilter ? (
          <FilterField label="Sport">
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
              value={filters.sportsId ? String(filters.sportsId) : ''}
              onChange={(event) => {
                const sportsId = event.target.value
                  ? Number(event.target.value)
                  : undefined;
                onChange({
                  ...filters,
                  sportsId,
                  slotId: undefined,
                });
              }}
            >
              <option value="">All sports</option>
              {sports.map((sport) => (
                <option key={sport.sportsId} value={sport.sportsId}>
                  {sport.sportsName}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}

        <FilterField label="Slot">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
            value={filters.slotId != null ? String(filters.slotId) : ''}
            disabled={slotSelectDisabled}
            onChange={(event) =>
              updateFilter(
                'slotId',
                event.target.value ? Number(event.target.value) : undefined,
              )
            }
          >
            <option value="">
              {slotSelectDisabled
                ? 'Select sport first'
                : slotsLoading
                  ? 'Loading slots…'
                  : 'All slots'}
            </option>
            {slotOptions.map((slot) => (
              <option key={slot.slotId} value={slot.slotId}>
                {slot.description}
                {slot.isActive === 0 ? ' (inactive)' : ''}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Status">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            value={filters.status ?? 'active'}
            onChange={(event) =>
              updateFilter(
                'status',
                event.target.value as EnrollmentFiltersState['status'],
              )
            }
          >
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
            <option value="all">All enrollments</option>
          </select>
        </FilterField>

        <FilterField label="Fee Status">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            value={filters.paymentDue ?? ''}
            onChange={(event) =>
              updateFilter(
                'paymentDue',
                (event.target.value ||
                  undefined) as EnrollmentFiltersState['paymentDue'],
              )
            }
          >
            <option value="">All students</option>
            <option value="overdue">Fees overdue (renewal pending)</option>
            <option value="due_soon">Fees due in the next 30 days</option>
          </select>
        </FilterField>

        <FilterField label="Start Date From">
          <Input
            type="date"
            value={filters.startDateFrom ?? ''}
            onChange={(event) =>
              updateFilter('startDateFrom', event.target.value || undefined)
            }
          />
        </FilterField>

        <FilterField label="Start Date To">
          <Input
            type="date"
            value={filters.startDateTo ?? ''}
            onChange={(event) =>
              updateFilter('startDateTo', event.target.value || undefined)
            }
          />
        </FilterField>

        <FilterField label="End Date From">
          <Input
            type="date"
            value={filters.endDateFrom ?? ''}
            onChange={(event) =>
              updateFilter('endDateFrom', event.target.value || undefined)
            }
          />
        </FilterField>

        <FilterField label="End Date To">
          <Input
            type="date"
            value={filters.endDateTo ?? ''}
            onChange={(event) =>
              updateFilter('endDateTo', event.target.value || undefined)
            }
          />
        </FilterField>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={onApply}>
          Apply Filters
        </Button>
        <Button type="button" variant="outline" onClick={onReset}>
          Reset
        </Button>
        {exportAction ? (
          <div className="w-full sm:ml-auto sm:w-auto">{exportAction}</div>
        ) : null}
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