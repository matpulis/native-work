import { ref, type Component, type Ref } from 'vue';
import type { ZodType } from 'zod';
import type { DialogSize, DialogTone } from '../config/dialog';

/**
 * Promise-based dialogs, for when a template-level <DialogConfirm> is more
 * ceremony than the call deserves:
 *
 *   if (await confirm({ title: 'Delete note?', tone: 'destructive' })) ...
 *
 * Requires a single <DialogHost /> mounted somewhere in the app.
 */

export interface AlertOptions {
  title?: string;
  message?: string;
  tone?: DialogTone;
  size?: DialogSize;
  confirmLabel?: string;
  icon?: Component | false;
  dismissible?: boolean;
}

export interface ConfirmOptions extends AlertOptions {
  cancelLabel?: string;
  actions?: 'row' | 'stacked';
}

export interface PromptOptions extends ConfirmOptions {
  value?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  schema?: ZodType;
  required?: boolean;
  multiline?: boolean;
  maxlength?: number;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
}

export type DialogKind = 'alert' | 'confirm' | 'prompt';

export interface DialogRequest {
  id: number;
  kind: DialogKind;
  options: PromptOptions;
  open: boolean;
  settle: (value: boolean | string | null) => void;
}

/** Module-level so any component can raise a dialog without prop drilling. */
const queue = ref<DialogRequest[]>([]);
let nextId = 1;

export function dialogQueue(): Ref<DialogRequest[]> {
  return queue;
}

function push(kind: DialogKind, options: PromptOptions): Promise<boolean | string | null> {
  return new Promise((resolve) => {
    const id = nextId++;
    queue.value = [
      ...queue.value,
      {
        id,
        kind,
        options,
        open: true,
        settle: (value) => {
          // Let the close transition finish before the entry is dropped.
          const entry = queue.value.find((item) => item.id === id);
          if (entry) entry.open = false;
          window.setTimeout(() => {
            queue.value = queue.value.filter((item) => item.id !== id);
          }, 400);
          resolve(value);
        },
      },
    ];
  });
}

export function useDialog() {
  return {
    /** Resolves once acknowledged. */
    alert: (options: AlertOptions = {}) => push('alert', options).then(() => undefined),
    /** Resolves true on confirm, false on cancel or dismiss. */
    confirm: (options: ConfirmOptions = {}) => push('confirm', options) as Promise<boolean>,
    /** Resolves the entered string, or null if cancelled. */
    prompt: (options: PromptOptions = {}) => push('prompt', options) as Promise<string | null>,
  };
}
