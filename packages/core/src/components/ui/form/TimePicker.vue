<script setup lang="ts">
import { computed, ref } from 'vue';
import { Clock, X } from 'lucide-vue-next';
import FieldShell from './FieldShell.vue';
import PickerSheet from './PickerSheet.vue';
import TimeWheel from './TimeWheel.vue';
import Text from '../Text.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useControlBox, useFormConfig } from '../../../composables/useFormConfig';
import { formatDate, parseISOTime, toISOTime } from '../../../composables/useDateTime';
import type { ControlSize, ControlVariant } from '../../../config/forms';

export interface Props extends FieldProps {
  /** HH:mm, 24-hour, regardless of how it is displayed. */
  modelValue?: string;
  placeholder?: string;
  size?: ControlSize;
  variant?: ControlVariant;
  use24Hour?: boolean;
  minuteStep?: number;
  locale?: string;
  presentation?: 'sheet' | 'inline';
  sheetTitle?: string;
  clearable?: boolean;
  displayFormat?: Intl.DateTimeFormatOptions;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select a time',
  presentation: 'sheet',
  clearable: true,
});

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, onBlur, setTouched } =
  useField<string>(props, emit as (event: 'update:modelValue', value: string) => void, {
    defaultValue: '',
  });

const { config } = useFormConfig();
const box = useControlBox();

const open = ref(false);
const draft = ref('');
const inline = computed(() => props.presentation === 'inline');

const display = computed(() => {
  const parsed = parseISOTime(value.value);
  if (!parsed) return '';
  const date = new Date();
  date.setHours(parsed.hour, parsed.minute, 0, 0);
  return formatDate(
    date,
    props.locale ?? config.value.datetime.locale,
    props.displayFormat ?? config.value.datetime.timeFormat,
  );
});

const triggerStyle = computed(() =>
  box({
    size: props.size,
    variant: props.variant,
    focused: open.value,
    error: hasError.value,
    disabled: isDisabled.value,
    row: true,
  }),
);

function roundToStep(date: Date): string {
  const step = props.minuteStep ?? config.value.datetime.minuteStep;
  date.setMinutes(Math.round(date.getMinutes() / step) * step, 0, 0);
  return toISOTime(date);
}

function openSheet() {
  if (isDisabled.value) return;
  draft.value = value.value || roundToStep(new Date());
  open.value = true;
}

function commit(next: string) {
  onInput(next);
  emit('change', next);
  setTouched(true);
  onBlur();
}

function confirm() {
  open.value = false;
  commit(draft.value);
}

function clear() {
  open.value = false;
  commit('');
}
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
    <TimeWheel
      v-if="inline"
      :model-value="value || '09:00'"
      :use24-hour="use24Hour"
      :minute-step="minuteStep"
      :locale="locale"
      @update:model-value="commit"
    />

    <template v-else>
      <button
        :id="id"
        type="button"
        :disabled="isDisabled"
        :style="triggerStyle"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        class="text-left outline-none"
        @click="openSheet"
      >
        <Clock :size="16" class="shrink-0" :style="{ color: config.colors.placeholder }" />
        <span class="flex-1 min-w-0 truncate">
          <Text
            as="span"
            :variant="config.sizes[size ?? config.size].font"
            :color="display ? 'primary' : ('#6b7280' as never)"
          >
            {{ display || placeholder }}
          </Text>
        </span>
        <span
          v-if="clearable && value"
          role="button"
          tabindex="-1"
          aria-label="Clear"
          class="shrink-0 text-gray-500 hover:text-gray-300"
          @click.stop="commit('')"
        >
          <X :size="16" />
        </span>
      </button>

      <PickerSheet
        v-model="open"
        :title="sheetTitle ?? label ?? 'Select a time'"
        :clearable="clearable && !!value"
        @confirm="confirm"
        @cancel="open = false"
        @clear="clear"
      >
        <TimeWheel
          v-model="draft"
          :use24-hour="use24Hour"
          :minute-step="minuteStep"
          :locale="locale"
        />
      </PickerSheet>
    </template>
  </FieldShell>
</template>
