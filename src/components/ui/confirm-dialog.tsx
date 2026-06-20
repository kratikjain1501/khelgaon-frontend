import { AlertTriangle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useConfirmDialogStore } from '@/stores/confirm-dialog.store';
import { cn } from '@/lib/utils';

export function ConfirmDialog() {
  const open = useConfirmDialogStore((state) => state.open);
  const options = useConfirmDialogStore((state) => state.options);
  const isLoading = useConfirmDialogStore((state) => state.isLoading);
  const resolveConfirm = useConfirmDialogStore((state) => state.resolveConfirm);

  const isDanger = options?.variant === 'danger';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isLoading) {
          resolveConfirm(false);
        }
      }}
    >
      <DialogContent
        className="max-w-md gap-0 overflow-hidden p-0"
        onPointerDownOutside={(event) => {
          if (isLoading) {
            event.preventDefault();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (isLoading) {
            event.preventDefault();
          }
        }}
      >
        <div
          className={cn(
            'flex items-start gap-4 border-b px-6 py-5',
            isDanger ? 'bg-destructive/5' : 'bg-muted/40',
          )}
        >
          <div
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-full',
              isDanger
                ? 'bg-destructive/10 text-destructive'
                : 'bg-primary/10 text-primary',
            )}
          >
            {isDanger ? (
              <Trash2 className="size-5" />
            ) : (
              <AlertTriangle className="size-5" />
            )}
          </div>
          <DialogHeader className="space-y-1.5 text-left">
            <DialogTitle className="text-foreground text-lg">
              {options?.title ?? 'Confirm action'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
              {options?.description}
            </DialogDescription>
          </DialogHeader>
        </div>

        <DialogFooter className="gap-2 px-6 py-4 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => resolveConfirm(false)}
          >
            {options?.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            type="button"
            variant={isDanger ? 'destructive' : 'default'}
            disabled={isLoading}
            onClick={() => resolveConfirm(true)}
          >
            {isLoading ? 'Please wait...' : (options?.confirmLabel ?? 'Confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
