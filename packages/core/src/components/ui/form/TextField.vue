<script setup lang="ts">
import { computed, ref } from 'vue';
import { X, Eye, EyeOff } from 'lucide-vue-next';
import FieldShell from './FieldShell.vue';
import Text from '../Text.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useFormConfig } from '../../../composables/useFormConfig';
import { useTypography } from '../../../composables/useTypography';
import type { ControlSize, ControlVariant } from '../../../config/forms';

export interface Props extends FieldProps {
  modelValue?: string | number;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  placeholder?: string;
  size?: ControlSize;
  variant?: ControlVariant;
  clearable?: boolean;
  /** Adds the show/hide eye for password fields. */
  revealable?: boolean;
  maxlength?: number;
  counter?: boolean;
  autocomplete?: string;
  inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search';
  enterkeyhint?: 'enter' | 'done' | 'go' | 'next' | 'search' | 'send';
  readonly?: boolean;
  autofocus?: boolean;
}

const props = withDefaults(defineProps<Props>(), { type: 'text' });
const emit = defineEmits<{
  'update:modelValue': [value: string | number];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  enter: [];
}>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, onBlur } = useField<
  string | number
>(props, emit as (event: 'update:modelValue', value: string | number) => void, {
  defaultValue: '',
});

const { config, tokensFor } = useFormConfig();
const typography = useTypography();

const tokens = computed(() => tokensFor(props.size));
const variant = computed(() => props.variant ?? config.value.variant);
const focused = ref(false);
const revealed = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);

const text = computed(() => (value.value === undefined || value.value === null ? '' : String(value.value)));
const inputType = computed(() =>
  props.type === 'password' && revealed.value ? 'text' : props.type,
);
const showClear = computed(
  () => props.clearable && !!text.value && !isDisabled.value && !props.readonly,
);

const boxStyle = computed(() => {
  const t = tokens.value;
  const c = config.value;
  const borderColor = hasError.value
    ? c.colors.borderError
    : focused.value
      ? c.colors.borderFocus
      : c.colors.border;

  const style: Record<string, string> = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    width: '100%',
    minHeight: `${t.minHeight}px`,
    borderRadius: `${t.radius}px`,
    padding: variant.value === 'plain' ? '0' : `${t.paddingY}px ${t.paddingX}px`,
    transition: `border-color ${c.duration}ms ease, box-shadow ${c.duration}ms ease, background-color ${c.duration}ms ease`,
  };

  if (variant.value === 'filled') {
    style.backgroundColor = isDisabled.value ? c.colors.fieldDisabled : c.colors.field;
  }
  if (variant.value !== 'plain') {
    style.border = `${c.borderWidth}px solid ${borderColor}`;
  }
  if (focused.value) {
    style.boxShadow = `0 0 0 ${c.ringWidth}px ${hasError.value ? c.colors.ringError : c.colors.ring}`;
  }
  return style;
});

// Input text follows the typography config; selection has to be re-enabled since
// controls default to non-selectable.
const inputStyle = computed(() => ({
  ...typography.resolve({ variant: tokens.value.font, selectable: true }).style,
  '--field-placeholder': config.value.colors.placeholder,
  color: config.value.colors.text,
  background: 'transparent',
  border: 'none',
  outline: 'none',
  padding: '0',
  width: '100%',
  minWidth: '0',
}));

function handleInput(event: Event) {
  const el = event.target as HTMLInputElement;
  const next = props.type === 'number' && el.value !== '' ? Number(el.value) : el.value;
  onInput(next);
}

function handleFocus(event: FocusEvent) {
  focused.value = true;
  emit('focus', event);
}

function handleBlur(event: FocusEvent) {
  focused.value = false;
  onBlur();
  emit('blur', event);
}

function clear() {
  onInput('');
  inputRef.value?.focus();
}

defineExpose({ focus: () => inputRef.value?.focus(), input: inputRef });
</script>

<template>
  <FieldShell
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :size="size"
    :input-id="id"
    :message-id="`${id}-message`"
    :disabled="isDisabled"
  >
    <div :style="boxStyle">
      <slot name="prefix" />

      <input
        :id="id"
        ref="inputRef"
        class="field-input"
        :type="inputType"
        :value="text"
        :placeholder="placeholder"
        :disabled="isDisabled"
        :readonly="readonly"
        :maxlength="maxlength"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :enterkeyhint="enterkeyhint"
        :autofocus="autofocus"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        :aria-required="required || undefined"
        :style="inputStyle"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @keyup.enter="emit('enter')"
      />

      <Text v-if="counter && maxlength" variant="caption2" color="tertiary" numeric>
        {{ text.length }}/{{ maxlength }}
      </Text>

      <button
        v-if="showClear"
        type="button"
        tabindex="-1"
        aria-label="Clear"
        class="shrink-0 text-gray-500 hover:text-gray-300 transition-colors"
        @click="clear"
      >
        <X :size="16" />
      </button>

      <button
        v-if="revealable && type === 'password'"
        type="button"
        tabindex="-1"
        :aria-label="revealed ? 'Hide' : 'Show'"
        class="shrink-0 text-gray-500 hover:text-gray-300 transition-colors"
        @click="revealed = !revealed"
      >
        <component :is="revealed ? EyeOff : Eye" :size="16" />
      </button>

      <slot name="suffix" />
    </div>
  </FieldShell>
</template>

<style scoped>
.field-input::placeholder {
  color: var(--field-placeholder);
}
.field-input::-webkit-outer-spin-button,
.field-input::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}
</style>
