import { ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AdminUserRecord } from '@/lib/api/users';

const DEFAULT_AVATAR = '/images/default-avatar.svg';

type UserPhotoPreviewDialogProps = {
  user: AdminUserRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function UserPhotoPreviewDialog({
  user,
  open,
  onOpenChange,
}: UserPhotoPreviewDialogProps) {
  const photoSrc = user?.photoUrl?.trim() || DEFAULT_AVATAR;
  const hasCustomPhoto = Boolean(user?.photoUrl?.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{user?.name ?? 'User photo'}</DialogTitle>
          <DialogDescription>
            {user?.roleName ? `${user.roleName} · ` : ''}
            {hasCustomPhoto
              ? 'Profile photo on file'
              : 'No custom photo — showing default avatar'}
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-hidden rounded-xl border border-border">
          <img
            src={photoSrc}
            alt={user ? `Photo of ${user.name}` : 'User photo'}
            className="aspect-[4/3] w-full bg-muted object-cover"
          />
        </div>

        {hasCustomPhoto ? (
          <Button variant="outline" asChild className="w-full">
            <a href={photoSrc} target="_blank" rel="noreferrer">
              Open full image in new tab
            </a>
          </Button>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type UserPhotoPreviewButtonProps = {
  user: AdminUserRecord;
  onPreview: (user: AdminUserRecord) => void;
};

export function UserPhotoPreviewButton({
  user,
  onPreview,
}: UserPhotoPreviewButtonProps) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={() => onPreview(user)}
      title="View profile photo"
    >
      <ImageIcon className="size-4" />
      Photo
    </Button>
  );
}