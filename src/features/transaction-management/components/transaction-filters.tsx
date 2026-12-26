import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  PAYMENT_TRANSACTION_STATUSES,
  type PaymentTransactionStatus,
} from '@/lib/api/payment-transaction-status';
import type { AdminPaymentTransactionsQuery } from '@/lib/api/payment-transactions';
import type { Sport } from '@/lib/api/sports';
import { digitsOnly, MOBILE_NO_LENGTH } from '@/lib/validation/identity';

const ENROLLMENT_ID_MAX_DIGITS = 12;

export type TransactionFiltersState = AdminPaymentTransactionsQuery;

type TransactionFiltersProps = {
  filters: TransactionFiltersState;
  sports: Sport[];
  onChange: (filters: TransactionFiltersState) => void;
  onApply: () => void;
  onReset: () => void;
  exportAction?: ReactNode;
};

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function TransactionFilters({
  filters,
  sports,
  onChange,
  onApply,
  onReset,
  exportAction,
}: TransactionFiltersProps) {
  const updateFilter = <K extends keyof TransactionFiltersState>(
    key: K,
    value: TransactionFiltersState[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">Filters</h3>
        <p className="text-muted-foreground text-sm">
          Filter by sport, enrollment ID, mobile, or transaction status.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <FilterField label="Sport">
          <select
            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            value={filters.sportsId ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              updateFilter('sportsId', value ? Number(value) : undefined);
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

        <FilterField label="Enrollment ID">
          <Input
            inputMode="numeric"
            placeholder="e.g. 1042"
            value={filters.enrollmentId ?? ''}
            onChange={(event) => {
              const raw = digitsOnly(
                event.target.value,
                ENROLLMENT_ID_MAX_DIGITS,
              );
              updateFilter(
                'enrollmentId',
                raw ? Number(raw) : undefined,
              );
            }}
          />
        </FilterField>

        <FilterField label="Mobile Number">
          <Input
            inputMode="numeric"
            placeholder="Search mobile"
            value={filters.mobileNo ?? ''}
            onChange={(event) =>
              updateFilter(
                'mobileNo',
                digitsOnly(event.target.value, MOBILE_NO_LENGTH),
              )
            }
          />
        </FilterField>

        <FilterField label="Transaction status">
          <select
            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            value={filters.status ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              updateFilter(
                'status',
                value ? (value as PaymentTransactionStatus) : undefined,
              );
            }}
          >
            <option value="">All statuses</option>
            {PAYMENT_TRANSACTION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </FilterField>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={onApply}>
          Apply filters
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