<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import FieldShell from './FieldShell.vue';
import Text from '../Text.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useFormConfig } from '../../../composables/useFormConfig';
import { useTypography } from '../../../composables/useTypography';
import type { ControlSize, ControlVariant } from '../../../config/forms';

export interface Props extends FieldProps {
  modelValue?: string;
  placeholder?: string;
  size?: ControlSize;
  variant?: ControlVariant;
  rows?: number;
  /** Grow with the content up to maxRows, then scroll. */
  autoGrow?: boolean;
  maxRows?: number;
  maxlength?: number;
  counter?: boolean;
  readonly?: boolean;
  resize?: 'none' | 'vertical';
}

const props = withDefaults(defineProps<Props>(), {
  rows: 3,
  autoGrow: true,
  maxRows: 8,
  resize: 'none',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, onBlur } =
  useField<string>(props, emit as (event: 'update:modelValue', value: string) => void, {
    defaultValue: '',
  });

const { config, tokensFor } = useFormConfig();
const typography = useTypography();

const tokens = computed(() => tokensFor(props.size));
const variant = computed(() => props.variant ?? config.value.variant);
const focused = ref(false);
const areaRef = ref<HTMLTextAreaElement | null>(null);

const text = computed(() => value.value ?? '');

const boxStyle = computed(() => {
  const t = tokens.value;
  const c = config.value;
  const borderColor = hasError.value
    ? c.colors.borderError
    : focused.value
      ? c.colors.borderFocus
      : c.colors.border;

  const style: Record<string, string> = {
    width: '100%',
    borderRadius: `${t.radius}px`,
    padding: variant.value === 'plain' ? '0' : `${t.paddingY}px ${t.paddingX}px`,
    transition: `border-color ${c.duration}ms ease, box-shadow ${c.duration}ms ease`,
  };
  if (variant.value === 'filled') {
    style.backgroundColor = isDisabled.value ? c.colors.fieldDisabled : c.colors.field;
  }
  if (variant.value !== 'plain') style.border = `${c.borderWidth}px solid ${borderColor}`;
  if (focused.value) {
    style.boxShadow = `0 0 0 ${c.ringWidth}px ${hasError.value ? c.colors.ringError : c.colors.ring}`;
  }
  return style;
});

const areaStyle = computed<Record<string, string | number>>(() => ({
  ...typography.resolve({ variant: tokens.value.font, selectable: true }).style,
  '--field-placeholder': config.value.colors.placeholder,
  color: config.value.colors.text,
  background: 'transparent',
  border: 'none',
  outline: 'none',
  padding: '0',
  width: '100%',
  display: 'block',
  resize: props.autoGrow ? 'none' : props.resize,
  overflowY: 'auto',
}));

function grow() {
  const el = areaRef.value;
  if (!el || !props.autoGrow) return;
  el.style.height = 'auto';
  const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 20;
  const max = lineHeight * props.maxRows;
  el.style.height = `${Math.min(el.scrollHeight, max)}px`;
}

function handleInput(event: Event) {
  onInput((event.target as HTMLTextAreaElement).value);
  void nextTick(grow);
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

onMounted(grow);
watch(text, () => void nextTick(grow));

defineExpose({ focus: () => areaRef.value?.focus() });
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
      <textarea
        :id="id"
        ref="areaRef"
        class="field-input"
        :value="text"
        :rows="rows"
        :placeholder="placeholder"
        :disabled="isDisabled"
        :readonly="readonly"
        :maxlength="maxlength"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        :aria-required="required || undefined"
        :style="areaStyle"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      <div v-if="counter && maxlength" class="flex justify-end pt-1">
        <Text variant="caption2" color="tertiary" numeric>{{ text.length }}/{{ maxlength }}</Text>
      </div>
    </div>
  </FieldShell>
</template>

<style scoped>
.field-input::placeholder {
  color: var(--field-placeholder);
}
</style>
