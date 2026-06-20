import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export type ToastItem = {
  id: string;
  title?: string;
  message: string;
  type: ToastType;
  durationMs: number;
};

type ToastInput = {
  message: string;
  title?: string;
  type: ToastType;
  durationMs?: number;
};

type ToastState = {
  toasts: ToastItem[];
  addToast: (input: ToastInput) => void;
  removeToast: (id: string) => void;
};

const DEFAULT_DURATION_MS = 4500;

function createToastId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  addToast: ({ message, title, type, durationMs = DEFAULT_DURATION_MS }) => {
    const id = createToastId();

    set((state) => ({
      toasts: [...state.toasts, { id, title, message, type, durationMs }],
    }));

    window.setTimeout(() => {
      const current = get().toasts;

      if (current.some((toast) => toast.id === id)) {
        get().removeToast(id);
      }
    }, durationMs);
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
}));

export const toast = {
  success: (message: string, title = 'Success') => {
    useToastStore.getState().addToast({ message, title, type: 'success' });
  },
  error: (message: string, title = 'Error') => {
    useToastStore.getState().addToast({ message, title, type: 'error', durationMs: 5500 });
  },
  info: (message: string, title = 'Info') => {
    useToastStore.getState().addToast({ message, title, type: 'info' });
  },
};
