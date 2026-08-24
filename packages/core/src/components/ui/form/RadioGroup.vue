<script setup lang="ts">
import { computed, provide, ref, type Ref } from 'vue';
import FieldShell from './FieldShell.vue';
import Radio from './Radio.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useFormConfig } from '../../../composables/useFormConfig';
import {
  RadioGroupKey,
  type RadioOption,
  type RadioValue,
  type RadioVariant,
} from '../../../composables/useRadioGroup';
import type { ControlSize } from '../../../config/forms';

export interface Props extends FieldProps {
  modelValue?: RadioValue;
  /** Declarative options, or put <Radio> children in the default slot instead. */
  options?: RadioOption[];
  size?: ControlSize;
  variant?: RadioVariant;
  orientation?: 'vertical' | 'horizontal';
}

const props = withDefaults(defineProps<Props>(), { variant: 'list', orientation: 'vertical' });
const emit = defineEmits<{
  'update:modelValue': [value: RadioValue];
  change: [value: RadioValue];
}>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, setTouched } =
  useField<RadioValue | undefined>(
    props,
    emit as (event: 'update:modelValue', value: RadioValue | undefined) => void,
    { defaultValue: undefined },
  );

const { tokensFor } = useFormConfig();
const tokens = computed(() => tokensFor(props.size));

/** Mount order of the options, so the arrow keys can walk them. */
const entries = ref<{ value: RadioValue; disabled: boolean }[]>([]);

function select(next: RadioValue) {
  if (isDisabled.value) return;
  setTouched(true);
  onInput(next);
  emit('change', next);
}

provide(RadioGroupKey, {
  value: computed(() => value.value) as Ref<RadioValue | undefined>,
  select,
  register: (entry) => {
    if (!entries.value.some((existing) => existing.value === entry.value)) {
      entries.value.push(entry);
    }
  },
  unregister: (target) => {
    entries.value = entries.value.filter((entry) => entry.value !== target);
  },
  tabbable: (target) => {
    if (value.value !== undefined) return value.value === target;
    return entries.value.find((entry) => !entry.disabled)?.value === target;
  },
  size: computed(() => props.size) as Ref<ControlSize | undefined>,
  variant: computed(() => props.variant) as Ref<RadioVariant>,
  disabled: isDisabled as Ref<boolean>,
  hasError: hasError as Ref<boolean>,
  name: id,
});

function move(step: number) {
  const enabled = entries.value.filter((entry) => !entry.disabled);
  if (!enabled.length) return;
  const current = enabled.findIndex((entry) => entry.value === value.value);
  const next = enabled[(current + step + enabled.length) % enabled.length];
  if (next) select(next.value);
}

function onKeydown(event: KeyboardEvent) {
  if (isDisabled.value) return;
  const forward = props.orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
  const back = props.orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
  if (event.key === forward) {
    event.preventDefault();
    move(1);
  } else if (event.key === back) {
    event.preventDefault();
    move(-1);
  }
}
</script>

<template>
  <FieldShell
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :size="size"
    :label-id="`${id}-label`"
    :message-id="`${id}-message`"
    :disabled="isDisabled"
  >
    <div
      role="radiogroup"
      :aria-labelledby="label ? `${id}-label` : undefined"
      :aria-describedby="describedBy"
      :aria-invalid="hasError || undefined"
      :class="orientation === 'horizontal' ? 'flex flex-wrap' : 'flex flex-col'"
      :style="{ gap: `${variant === 'list' ? tokens.gap : tokens.gap * 2}px` }"
      @keydown="onKeydown"
    >
      <slot>
        <Radio
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
          :label="option.label"
          :hint="option.hint"
          :disabled="option.disabled"
        />
      </slot>
    </div>
  </FieldShell>
</template>
