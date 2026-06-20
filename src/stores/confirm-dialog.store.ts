import { create } from 'zustand';

export type ConfirmVariant = 'danger' | 'default';

export type ConfirmDialogOptions = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
};

type ConfirmDialogState = {
  open: boolean;
  options: ConfirmDialogOptions | null;
  isLoading: boolean;
  requestConfirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  resolveConfirm: (confirmed: boolean) => void;
  setLoading: (loading: boolean) => void;
};

let pendingResolve: ((value: boolean) => void) | null = null;

export const useConfirmDialogStore = create<ConfirmDialogState>((set) => ({
  open: false,
  options: null,
  isLoading: false,

  requestConfirm: (options) =>
    new Promise<boolean>((resolve) => {
      pendingResolve = resolve;
      set({ open: true, options, isLoading: false });
    }),

  resolveConfirm: (confirmed) => {
    pendingResolve?.(confirmed);
    pendingResolve = null;
    set({ open: false, options: null, isLoading: false });
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));
