/**
 * Single source of truth for dialogs, alongside the typography and forms configs.
 * Override globally with provideDialogConfig() or per subtree with <DialogProvider>.
 */

export type DialogSize = 'sm' | 'md' | 'lg' | 'full';
/** Tone drives the accent, the icon colour and the confirm button. */
export type DialogTone = 'default' | 'destructive' | 'warning' | 'success';

export interface DialogSizeTokens {
  width: number;
  radius: number;
  padding: number;
  gap: number;
}

export interface DialogConfig {
  size: DialogSize;
  sizes: Record<DialogSize, DialogSizeTokens>;
  colors: {
    panel: string;
    border: string;
    backdrop: string;
    title: string;
    body: string;
    separator: string;
    default: string;
    destructive: string;
    warning: string;
    success: string;
  };
  /** Backdrop blur in px. 0 disables it. */
  backdropBlur: number;
  duration: number;
  /** Distance the panel travels as it settles. */
  enterScale: number;
  dismissible: boolean;
  closeOnEscape: boolean;
  lockScroll: boolean;
  haptics: boolean;
  zIndex: number;
  labels: {
    confirm: string;
    cancel: string;
    dismiss: string;
  };
}

export const dialog: DialogConfig = {
  size: 'md',

  sizes: {
    sm: { width: 280, radius: 20, padding: 20, gap: 8 },
    md: { width: 340, radius: 22, padding: 22, gap: 10 },
    lg: { width: 420, radius: 24, padding: 24, gap: 12 },
    full: { width: 0, radius: 24, padding: 24, gap: 12 },
  },

  colors: {
    panel: '#111827',
    border: 'rgba(255, 255, 255, 0.08)',
    backdrop: 'rgba(0, 0, 0, 0.55)',
    title: '#ffffff',
    body: '#9ca3af',
    separator: 'rgba(255, 255, 255, 0.08)',
    default: '#3b82f6',
    destructive: '#ef4444',
    warning: '#f59e0b',
    success: '#22c55e',
  },

  backdropBlur: 6,
  duration: 220,
  enterScale: 1.08,

  dismissible: true,
  closeOnEscape: true,
  lockScroll: true,
  haptics: true,
  zIndex: 60,

  labels: {
    confirm: 'OK',
    cancel: 'Cancel',
    dismiss: 'Close',
  },
};

export default dialog;
