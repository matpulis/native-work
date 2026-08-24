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
  forms as defaultForms,
  type ControlSize,
  type ControlVariant,
  type ControlSizeTokens,
  type FormsConfig,
} from '../config/forms';

export interface FormsOverrides {
  size?: FormsConfig['size'];
  variant?: FormsConfig['variant'];
  sizes?: Partial<Record<ControlSize, Partial<ControlSizeTokens>>>;
  colors?: Partial<FormsConfig['colors']>;
  borderWidth?: number;
  ringWidth?: number;
  duration?: number;
  haptics?: boolean;
  validateOn?: FormsConfig['validateOn'];
  revalidateOn?: FormsConfig['revalidateOn'];
  showRequiredMarker?: boolean;
  requiredMarker?: string;
  messages?: Partial<FormsConfig['messages']>;
  datetime?: Partial<FormsConfig['datetime']>;
}

const FormsConfigKey: InjectionKey<ComputedRef<FormsConfig>> = Symbol('forms-config');

export function mergeForms(base: FormsConfig, overrides: FormsOverrides | undefined): FormsConfig {
  if (!overrides) return base;

  const sizes = { ...base.sizes };
  for (const [name, patch] of Object.entries(overrides.sizes ?? {})) {
    const key = name as ControlSize;
    if (patch) sizes[key] = { ...sizes[key], ...patch };
  }

  return {
    ...base,
    ...overrides,
    sizes,
    colors: { ...base.colors, ...overrides.colors },
    messages: { ...base.messages, ...overrides.messages },
    datetime: { ...base.datetime, ...overrides.datetime },
  };
}

/** Override control styling for a subtree. Nested calls merge onto their parent. */
export function provideFormConfig(source: MaybeRefOrGetter<FormsOverrides>) {
  const parent = inject(FormsConfigKey, null);
  const merged = computed(() => mergeForms(parent?.value ?? defaultForms, toValue(source)));
  provide(FormsConfigKey, merged);
  return merged;
}

/**
 * The bordered box every control sits in, defined once so fields and pickers
 * cannot drift apart.
 */
export function useControlBox() {
  const { config, tokensFor } = useFormConfig();
  return (options: {
    size?: ControlSize;
    variant?: ControlVariant;
    focused?: boolean;
    error?: boolean;
    disabled?: boolean;
    /** Lay the contents out as a row and hold the control height. */
    row?: boolean;
  }) => {
    const t = tokensFor(options.size);
    const c = config.value;
    const variant = options.variant ?? c.variant;
    const borderColor = options.error
      ? c.colors.borderError
      : options.focused
        ? c.colors.borderFocus
        : c.colors.border;

    const style: Record<string, string> = {
      width: '100%',
      borderRadius: `${t.radius}px`,
      padding: variant === 'plain' ? '0' : `${t.paddingY}px ${t.paddingX}px`,
      transition: `border-color ${c.duration}ms ease, box-shadow ${c.duration}ms ease, background-color ${c.duration}ms ease`,
    };
    if (options.row) {
      style.display = 'flex';
      style.alignItems = 'center';
      style.gap = '8px';
      style.minHeight = `${t.minHeight}px`;
    }
    if (variant === 'filled') {
      style.backgroundColor = options.disabled ? c.colors.fieldDisabled : c.colors.field;
    }
    if (variant !== 'plain') style.border = `${c.borderWidth}px solid ${borderColor}`;
    if (options.focused) {
      style.boxShadow = `0 0 0 ${c.ringWidth}px ${options.error ? c.colors.ringError : c.colors.ring}`;
    }
    return style;
  };
}

export function useFormConfig() {
  const injected = inject(FormsConfigKey, null);
  const config = computed(() => injected?.value ?? defaultForms);
  const tokensFor = (size?: ControlSize) => config.value.sizes[size ?? config.value.size];
  return { config, tokensFor };
}
