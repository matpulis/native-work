<script setup lang="ts">
import { computed, ref } from 'vue';
import { CalendarClock, X } from 'lucide-vue-next';
import FieldShell from './FieldShell.vue';
import PickerSheet from './PickerSheet.vue';
import Calendar from './Calendar.vue';
import TimeWheel from './TimeWheel.vue';
import Text from '../Text.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useControlBox, useFormConfig } from '../../../composables/useFormConfig';
import {
  formatDate,
  parseISODate,
  parseISODateTime,
  parseISOTime,
  toISODate,
  toISOTime,
} from '../../../composables/useDateTime';
import type { ControlSize, ControlVariant } from '../../../config/forms';

export interface Props extends FieldProps {
  /** YYYY-MM-DDTHH:mm */
  modelValue?: string;
  placeholder?: string;
  size?: ControlSize;
  variant?: ControlVariant;
  min?: string;
  max?: string;
  disabledDate?: (date: Date) => boolean;
  locale?: string;
  weekStart?: 0 | 1;
  use24Hour?: boolean;
  minuteStep?: number;
  presentation?: 'sheet' | 'inline';
  sheetTitle?: string;
  clearable?: boolean;
  displayFormat?: Intl.DateTimeFormatOptions;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select date and time',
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
const tab = ref<'date' | 'time'>('date');
const draftDate = ref('');
const draftTime = ref('');

const inline = computed(() => props.presentation === 'inline');
const locale = computed(() => props.locale ?? config.value.datetime.locale);

const display = computed(() =>
  formatDate(
    parseISODateTime(value.value),
    locale.value,
    props.displayFormat ?? {
      ...config.value.datetime.dateFormat,
      ...config.value.datetime.timeFormat,
    },
  ),
);

const draftDateLabel = computed(() =>
  formatDate(parseISODate(draftDate.value), locale.value, { day: 'numeric', month: 'short' }),
);
const draftTimeLabel = computed(() => {
  const parsed = parseISOTime(draftTime.value);
  if (!parsed) return '';
  const date = new Date();
  date.setHours(parsed.hour, parsed.minute, 0, 0);
  return formatDate(date, locale.value, config.value.datetime.timeFormat);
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
  const current = parseISODateTime(value.value) ?? new Date();
  const step = props.minuteStep ?? config.value.datetime.minuteStep;
  if (!value.value) current.setMinutes(Math.round(current.getMinutes() / step) * step, 0, 0);
  draftDate.value = toISODate(current);
  draftTime.value = toISOTime(current);
  tab.value = 'date';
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
  commit(draftDate.value ? `${draftDate.value}T${draftTime.value || '00:00'}` : '');
}

function clear() {
  open.value = false;
  commit('');
}

/** Inline mode writes straight through on every change. */
function commitInline(date: string, time: string) {
  commit(date ? `${date}T${time || '00:00'}` : '');
}

const inlineDate = computed(() => value.value.split('T')[0] ?? '');
const inlineTime = computed(() => value.value.split('T')[1] ?? '09:00');

function tabStyle(active: boolean) {
  return {
    flex: '1 1 0',
    padding: '8px 12px',
    borderRadius: '10px',
    backgroundColor: active ? config.value.colors.accent : 'transparent',
    transition: `background-color ${config.value.duration}ms ease`,
  } as Record<string, string>;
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
    <div v-if="inline" class="space-y-3">
      <Calendar
        :model-value="inlineDate"
        :min="min"
        :max="max"
        :disabled-date="disabledDate"
        :locale="locale"
        :week-start="weekStart"
        @update:model-value="(date) => commitInline(typeof date === 'string' ? date : (date[0] ?? ''), inlineTime)"
      />
      <TimeWheel
        :model-value="inlineTime"
        :use24-hour="use24Hour"
        :minute-step="minuteStep"
        :locale="locale"
        @update:model-value="(time) => commitInline(inlineDate || toISODate(new Date()), time)"
      />
    </div>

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
        <CalendarClock :size="16" class="shrink-0" :style="{ color: config.colors.placeholder }" />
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
        :title="sheetTitle ?? label ?? 'Select date and time'"
        :clearable="clearable && !!value"
        @confirm="confirm"
        @cancel="open = false"
        @clear="clear"
      >
        <!-- Two panels rather than one long scroll: the sheet stays thumb-sized. -->
        <div
          class="flex gap-1 p-1 rounded-xl mb-3"
          :style="{ backgroundColor: config.colors.field }"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="tab === 'date'"
            :style="tabStyle(tab === 'date')"
            @click="tab = 'date'"
          >
            <Text as="span" variant="footnote" :weight="tab === 'date' ? 'semibold' : 'regular'">
              {{ draftDateLabel || 'Date' }}
            </Text>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="tab === 'time'"
            :style="tabStyle(tab === 'time')"
            @click="tab = 'time'"
          >
            <Text as="span" variant="footnote" :weight="tab === 'time' ? 'semibold' : 'regular'">
              {{ draftTimeLabel || 'Time' }}
            </Text>
          </button>
        </div>

        <Calendar
          v-if="tab === 'date'"
          v-model="draftDate"
          :min="min"
          :max="max"
          :disabled-date="disabledDate"
          :locale="locale"
          :week-start="weekStart"
          show-today
          @select="tab = 'time'"
        />
        <TimeWheel
          v-else
          v-model="draftTime"
          :use24-hour="use24Hour"
          :minute-step="minuteStep"
          :locale="locale"
        />
      </PickerSheet>
    </template>
  </FieldShell>
</template>
