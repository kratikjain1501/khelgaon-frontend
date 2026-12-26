import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isSystemSeededRole, type Role } from '@/lib/api/roles';

type RolesTableProps = {
  roles: Role[];
  editingRoleId: number | null;
  allowDelete?: boolean;
  deletingRoleId: number | null;
  onEdit: (role: Role) => void;
  onDelete?: (role: Role) => void;
};

export function RolesTable({
  roles,
  editingRoleId,
  allowDelete = true,
  deletingRoleId,
  onEdit,
  onDelete,
}: RolesTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Role Name</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role, index) => {
            const isProtected = isSystemSeededRole(role.roleName);
            const isEditing = editingRoleId === role.roleId;

            return (
              <tr
                key={role.roleId}
                className={`border-b last:border-b-0 ${isEditing ? 'row-selected' : ''}`}
              >
                <td className="text-muted-foreground px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{role.roleName}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      role.isActive === 1
                        ? 'badge-success'
                        : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600'
                    }
                  >
                    {role.isActive === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(role)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    {allowDelete && onDelete ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isProtected || deletingRoleId === role.roleId}
                        onClick={() => onDelete(role)}
                        className="text-red-600 hover:text-red-700"
                      >
                        {deletingRoleId === role.roleId ? 'Deleting...' : 'Delete'}
                      </Button>
                    ) : null}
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
