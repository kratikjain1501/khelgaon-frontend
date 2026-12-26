import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Role } from '@/lib/api/roles';
import type { AdminUsersQuery } from '@/lib/api/users';

export type UserFiltersState = AdminUsersQuery;

type UserFiltersProps = {
  filters: UserFiltersState;
  roles: Role[];
  onChange: (filters: UserFiltersState) => void;
  onApply: () => void;
  onReset: () => void;
  exportAction?: ReactNode;
};

export function UserFilters({
  filters,
  roles,
  onChange,
  onApply,
  onReset,
  exportAction,
}: UserFiltersProps) {
  const roleOptions = [...roles].sort((a, b) =>
    a.roleName.localeCompare(b.roleName),
  );
  const updateFilter = <K extends keyof UserFiltersState>(
    key: K,
    value: UserFiltersState[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">Search & Filters</h3>
        <p className="text-muted-foreground text-sm">
          Search by name, Aadhar, or mobile number. Filter by role, status, or creation date.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <FilterField label="Search">
          <Input
            placeholder="Name, Aadhar, or mobile"
            value={filters.search ?? ''}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
        </FilterField>

        <FilterField label="Role">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            value={filters.roleId != null ? String(filters.roleId) : ''}
            onChange={(event) => {
              const value = event.target.value;
              updateFilter('roleId', value ? Number(value) : undefined);
            }}
          >
            <option value="">All roles</option>
            {roleOptions.map((role) => (
              <option key={role.roleId} value={role.roleId}>
                {role.roleName}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Status">
          <select
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            value={filters.status ?? 'all'}
            onChange={(event) =>
              updateFilter(
                'status',
                event.target.value as UserFiltersState['status'],
              )
            }
          >
            <option value="all">All users</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
        </FilterField>

        <FilterField label="Created From">
          <Input
            type="date"
            value={filters.createdFrom ?? ''}
            onChange={(event) =>
              updateFilter('createdFrom', event.target.value || undefined)
            }
          />
        </FilterField>

        <FilterField label="Created To">
          <Input
            type="date"
            value={filters.createdTo ?? ''}
            onChange={(event) =>
              updateFilter('createdTo', event.target.value || undefined)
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
