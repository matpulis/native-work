<script setup lang="ts">
import { computed, ref } from 'vue';
import { Calendar as CalendarIcon, X } from 'lucide-vue-next';
import FieldShell from './FieldShell.vue';
import PickerSheet from './PickerSheet.vue';
import Calendar from './Calendar.vue';
import Text from '../Text.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useControlBox, useFormConfig } from '../../../composables/useFormConfig';
import { formatDate, parseISODate, toISODate } from '../../../composables/useDateTime';
import type { ControlSize, ControlVariant } from '../../../config/forms';

type DateValue = string | [string, string];

export interface Props extends FieldProps {
  /** YYYY-MM-DD, or a [start, end] tuple when `range` is set. */
  modelValue?: DateValue;
  /** Long-press and drag a day to sweep a range; tap either end to move it. */
  range?: boolean;
  placeholder?: string;
  size?: ControlSize;
  variant?: ControlVariant;
  min?: string;
  max?: string;
  disabledDate?: (date: Date) => boolean;
  locale?: string;
  weekStart?: 0 | 1;
  /** 'sheet' opens the bottom sheet; 'inline' renders the calendar in place. */
  presentation?: 'sheet' | 'inline';
  sheetTitle?: string;
  clearable?: boolean;
  showToday?: boolean;
  displayFormat?: Intl.DateTimeFormatOptions;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select a date',
  presentation: 'sheet',
  clearable: true,
  showToday: true,
});

const emit = defineEmits<{
  'update:modelValue': [value: DateValue];
  change: [value: DateValue];
}>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, onBlur, setTouched } =
  useField<DateValue>(props, emit as (event: 'update:modelValue', value: DateValue) => void, {
    defaultValue: props.range ? ['', ''] : '',
  });

const { config } = useFormConfig();
const box = useControlBox();

const open = ref(false);
const draft = ref<DateValue>('');

const parts = computed<[string, string]>(() => {
  const current = value.value;
  if (Array.isArray(current)) return [current[0] ?? '', current[1] ?? ''];
  return [typeof current === 'string' ? current : '', ''];
});
const hasValue = computed(() => !!parts.value[0]);

const inline = computed(() => props.presentation === 'inline');
function formatOne(iso: string) {
  return formatDate(
    parseISODate(iso),
    props.locale ?? config.value.datetime.locale,
    props.displayFormat ?? config.value.datetime.dateFormat,
  );
}

const display = computed(() => {
  const [from, to] = parts.value;
  if (!from) return '';
  if (!props.range) return formatOne(from);
  return to ? `${formatOne(from)} - ${formatOne(to)}` : `${formatOne(from)} - ...`;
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

function openSheet() {
  if (isDisabled.value) return;
  const today = toISODate(new Date());
  const [from, to] = parts.value;
  draft.value = props.range ? [from || today, to] : from || today;
  open.value = true;
}

function commit(next: DateValue) {
  onInput(next);
  emit('change', next);
  setTouched(true);
  // Confirming is this control's blur: it settles and validates.
  onBlur();
}

function confirm() {
  open.value = false;
  const next = draft.value;
  // A range left half-drawn collapses to a single day rather than committing empty.
  if (props.range && Array.isArray(next)) commit([next[0] ?? '', next[1] || next[0] || '']);
  else commit(next);
}

const empty = computed<DateValue>(() => (props.range ? ['', ''] : ''));

function clear() {
  open.value = false;
  commit(empty.value);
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
    <Calendar
      v-if="inline"
      :model-value="value"
      :range="range"
      :min="min"
      :max="max"
      :disabled-date="disabledDate"
      :locale="locale"
      :week-start="weekStart"
      :show-today="showToday"
      @update:model-value="commit"
    />

    <template v-else>
      <button
        :id="id"
        type="button"
        :disabled="isDisabled"
        :style="triggerStyle"
        :aria-haspopup="'dialog'"
        :aria-expanded="open"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        class="text-left outline-none"
        @click="openSheet"
      >
        <CalendarIcon :size="16" class="shrink-0" :style="{ color: config.colors.placeholder }" />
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
          v-if="clearable && hasValue"
          role="button"
          tabindex="-1"
          aria-label="Clear"
          class="shrink-0 text-gray-500 hover:text-gray-300"
          @click.stop="commit(empty)"
        >
          <X :size="16" />
        </span>
      </button>

      <PickerSheet
        v-model="open"
        :title="sheetTitle ?? label ?? (range ? 'Select dates' : 'Select a date')"
        :clearable="clearable && hasValue"
        @confirm="confirm"
        @cancel="open = false"
        @clear="clear"
      >
        <Calendar
          v-model="draft"
          :range="range"
          :min="min"
          :max="max"
          :disabled-date="disabledDate"
          :locale="locale"
          :week-start="weekStart"
          :show-today="showToday"
        />
      </PickerSheet>
    </template>
  </FieldShell>
</template>
