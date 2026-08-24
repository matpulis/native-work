import {
  computed,
  inject,
  provide,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue';
import {
  dialog as defaultDialog,
  type DialogConfig,
  type DialogSize,
  type DialogSizeTokens,
} from '../config/dialog';

export interface DialogOverrides {
  size?: DialogSize;
  sizes?: Partial<Record<DialogSize, Partial<DialogSizeTokens>>>;
  colors?: Partial<DialogConfig['colors']>;
  backdropBlur?: number;
  duration?: number;
  enterScale?: number;
  dismissible?: boolean;
  closeOnEscape?: boolean;
  lockScroll?: boolean;
  haptics?: boolean;
  zIndex?: number;
  labels?: Partial<DialogConfig['labels']>;
}

const DialogConfigKey: InjectionKey<ComputedRef<DialogConfig>> = Symbol('dialog-config');

export function mergeDialog(base: DialogConfig, overrides: DialogOverrides | undefined): DialogConfig {
  if (!overrides) return base;

  const sizes = { ...base.sizes };
  for (const [name, patch] of Object.entries(overrides.sizes ?? {})) {
    const key = name as DialogSize;
    if (patch) sizes[key] = { ...sizes[key], ...patch };
  }

  return {
    ...base,
    ...overrides,
    sizes,
    colors: { ...base.colors, ...overrides.colors },
    labels: { ...base.labels, ...overrides.labels },
  };
}

export function provideDialogConfig(source: MaybeRefOrGetter<DialogOverrides>) {
  const parent = inject(DialogConfigKey, null);
  const merged = computed(() => mergeDialog(parent?.value ?? defaultDialog, toValue(source)));
  provide(DialogConfigKey, merged);
  return merged;
}

export function useDialogConfig() {
  const injected = inject(DialogConfigKey, null);
  const config = computed(() => injected?.value ?? defaultDialog);
  const tokensFor = (size?: DialogSize) => config.value.sizes[size ?? config.value.size];
  return { config, tokensFor };
}
