import { inject, type InjectionKey, type Ref } from 'vue';
import type { ControlSize } from '../config/forms';

export type RadioValue = string | number | boolean;
export type RadioVariant = 'list' | 'dot';

export interface RadioOption {
  label: string;
  value: RadioValue;
  hint?: string;
  disabled?: boolean;
}

export interface RadioGroupContext {
  value: Ref<RadioValue | undefined>;
  select: (value: RadioValue) => void;
  register: (entry: { value: RadioValue; disabled: boolean }) => void;
  unregister: (value: RadioValue) => void;
  /** The group is a single tab stop: the checked option owns it, else the first enabled one. */
  tabbable: (value: RadioValue) => boolean;
  size: Ref<ControlSize | undefined>;
  variant: Ref<RadioVariant>;
  disabled: Ref<boolean>;
  hasError: Ref<boolean>;
  name: string;
}

export const RadioGroupKey: InjectionKey<RadioGroupContext> = Symbol('radio-group');

export function useRadioGroupContext() {
  return inject(RadioGroupKey, null);
}
