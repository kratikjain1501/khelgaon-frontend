import { Pencil, Trash2, UserCheck, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PROTECTED_ROLE_NAME } from '@/lib/api/roles';
import type { AdminUserRecord } from '@/lib/api/users';

function formatDate(value: string | null) {
  if (!value) {
    return '—';
  }

  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

type UsersTableProps = {
  users: AdminUserRecord[];
  page: number;
  limit: number;
  currentUserId: number | null;
  onEdit: (user: AdminUserRecord) => void;
  onActivate: (user: AdminUserRecord) => void;
  onDeactivate: (user: AdminUserRecord) => void;
  onDelete: (user: AdminUserRecord) => void;
  isActionPending: boolean;
};

export function UsersTable({
  users,
  page,
  limit,
  currentUserId,
  onEdit,
  onActivate,
  onDeactivate,
  onDelete,
  isActionPending,
}: UsersTableProps) {
  const rowOffset = (page - 1) * limit;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[960px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Name</th>
            <th className="px-4 py-3 text-left font-medium">Aadhar</th>
            <th className="px-4 py-3 text-left font-medium">Mobile</th>
            <th className="px-4 py-3 text-left font-medium">Role</th>
            <th className="px-4 py-3 text-left font-medium">Created</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((userRecord, index) => {
            const isActive = userRecord.isActive === 1;
            const isProtected =
              userRecord.roleName === PROTECTED_ROLE_NAME ||
              userRecord.userId === currentUserId;

            return (
              <tr key={userRecord.userId} className="border-b last:border-b-0">
                <td className="text-muted-foreground px-4 py-3">
                  {rowOffset + index + 1}
                </td>
                <td className="px-4 py-3 font-medium">{userRecord.name}</td>
                <td className="px-4 py-3">{userRecord.aadharNo}</td>
                <td className="px-4 py-3">{userRecord.mobileNo}</td>
                <td className="px-4 py-3">
                  {userRecord.roleName ?? '—'}
                  {userRecord.sportsName ? (
                    <span className="text-muted-foreground block text-xs">
                      Sport: {userRecord.sportsName}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{formatDate(userRecord.createdOn)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      isActive
                        ? 'badge-success'
                        : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isProtected || isActionPending}
                      onClick={() => onEdit(userRecord)}
                    >
                      <Pencil className="size-4" />
                      Edit
                    </Button>
                    {isActive ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isProtected || isActionPending}
                        onClick={() => onDeactivate(userRecord)}
                      >
                        <UserX className="size-4" />
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isProtected || isActionPending}
                        onClick={() => onActivate(userRecord)}
                      >
                        <UserCheck className="size-4" />
                        Activate
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={isProtected || isActionPending}
                      onClick={() => onDelete(userRecord)}
                    >
                      <Trash2 className="size-4" />
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
