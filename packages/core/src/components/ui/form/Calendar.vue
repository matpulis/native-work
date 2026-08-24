<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import Text from '../Text.vue';
import { useFormConfig } from '../../../composables/useFormConfig';
import {
  addMonths,
  buildMonth,
  isAfter,
  isBefore,
  isSameDay,
  monthLabel,
  parseISODate,
  startOfDay,
  toISODate,
  weekdayLabels,
} from '../../../composables/useDateTime';

export type CalendarValue = string | [string, string];

const props = withDefaults(
  defineProps<{
    /** YYYY-MM-DD, or a [start, end] tuple when `range` is set. */
    modelValue?: CalendarValue;
    range?: boolean;
    min?: string;
    max?: string;
    disabledDate?: (date: Date) => boolean;
    locale?: string;
    weekStart?: 0 | 1;
    showToday?: boolean;
    /** Hold this long on a day to start dragging a range. */
    longPressDelay?: number;
  }>(),
  { longPressDelay: 280 },
);

const emit = defineEmits<{
  'update:modelValue': [value: CalendarValue];
  select: [value: CalendarValue];
}>();

const { config } = useFormConfig();
const settings = computed(() => config.value.datetime);
const locale = computed(() => props.locale ?? settings.value.locale);
const weekStart = computed(() => props.weekStart ?? settings.value.weekStart);

/* ------------------------------------------------------------------- values */

const tuple = computed<[string, string]>(() => {
  const value = props.modelValue;
  if (Array.isArray(value)) return [value[0] ?? '', value[1] ?? ''];
  return [typeof value === 'string' ? value : '', ''];
});

const selected = computed(() => (props.range ? null : parseISODate(tuple.value[0])));
const rangeStart = computed(() => (props.range ? parseISODate(tuple.value[0]) : null));
const rangeEnd = computed(() => (props.range ? parseISODate(tuple.value[1]) : null));
const hasFullRange = computed(() => !!rangeStart.value && !!rangeEnd.value);

const minDate = computed(() => parseISODate(props.min));
const maxDate = computed(() => parseISODate(props.max));

const view = ref(startOfDay(parseISODate(tuple.value[0]) ?? new Date()));
watch(
  () => props.modelValue,
  () => {
    if (dragging.value) return;
    const anchor = parseISODate(tuple.value[0]);
    if (anchor) view.value = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  },
);

const days = computed(() =>
  buildMonth(view.value.getFullYear(), view.value.getMonth(), weekStart.value),
);
const labels = computed(() => weekdayLabels(locale.value, weekStart.value));
const title = computed(() => monthLabel(view.value, locale.value));

/* Which endpoint a tap will move. Set by tapping a defined start or end. */
const editing = ref<'start' | 'end' | null>(null);

function isDisabled(date: Date): boolean {
  if (minDate.value && isBefore(date, minDate.value)) return true;
  if (maxDate.value && isAfter(date, maxDate.value)) return true;
  return props.disabledDate?.(date) ?? false;
}

function emitValue(value: CalendarValue, settle: boolean) {
  emit('update:modelValue', value);
  if (settle) emit('select', value);
}

function orderedRange(a: string, b: string): [string, string] {
  return a <= b ? [a, b] : [b, a];
}

function select(date: Date) {
  if (isDisabled(date)) return;
  const iso = toISODate(date);

  if (!props.range) {
    emitValue(iso, true);
    return;
  }

  const [start, end] = tuple.value;

  // Moving one end of an existing range; the ends swap if you cross over.
  if (editing.value === 'start') {
    editing.value = null;
    emitValue(orderedRange(iso, end || iso), true);
    return;
  }
  if (editing.value === 'end') {
    editing.value = null;
    emitValue(orderedRange(start || iso, iso), true);
    return;
  }

  // Tapping an endpoint of a finished range picks that end up instead of restarting.
  if (hasFullRange.value) {
    if (isSameDay(date, rangeStart.value)) {
      editing.value = 'start';
      return;
    }
    if (isSameDay(date, rangeEnd.value)) {
      editing.value = 'end';
      return;
    }
    emitValue([iso, ''], false);
    return;
  }

  if (!start) {
    emitValue([iso, ''], false);
    return;
  }
  emitValue(orderedRange(start, iso), true);
}

function selectToday() {
  const today = startOfDay(new Date());
  view.value = new Date(today.getFullYear(), today.getMonth(), 1);
  if (!isDisabled(today)) select(today);
}

/* ------------------------------------------------------- month paging + swipe */

const direction = ref(1);

function canPage(step: number): boolean {
  const target = addMonths(view.value, step);
  if (step < 0 && minDate.value) {
    return !isBefore(new Date(target.getFullYear(), target.getMonth() + 1, 0), minDate.value);
  }
  if (step > 0 && maxDate.value) return !isAfter(target, maxDate.value);
  return true;
}

function page(step: number) {
  if (!canPage(step)) return;
  direction.value = step;
  view.value = addMonths(view.value, step);
}

/* ------------------------------------------- long-press range drag + swipe */

const dragging = ref(false);
let pressTimer: ReturnType<typeof setTimeout> | null = null;
let pressAnchor = '';
let startX = 0;
let startY = 0;
let suppressClick = false;

function haptic(duration: number) {
  if (!config.value.haptics) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(duration);
  } catch {
    /* ignore */
  }
}

function dateAtPoint(x: number, y: number): string | null {
  const el = document.elementFromPoint(x, y)?.closest('[data-date]');
  return el?.getAttribute('data-date') ?? null;
}

function clearPressTimer() {
  if (pressTimer) clearTimeout(pressTimer);
  pressTimer = null;
}

function beginGesture(x: number, y: number) {
  startX = x;
  startY = y;
  clearPressTimer();
  if (!props.range) return;

  const iso = dateAtPoint(x, y);
  const date = parseISODate(iso);
  if (!iso || !date || isDisabled(date)) return;

  pressTimer = setTimeout(() => {
    pressTimer = null;
    pressAnchor = iso;
    dragging.value = true;
    editing.value = null;
    haptic(8);
    emitValue([iso, iso], false);
  }, props.longPressDelay);
}

/** True when the calendar has claimed the gesture and the browser should stand down. */
function moveGesture(x: number, y: number): boolean {
  if (pressTimer) {
    if (Math.abs(x - startX) > 8 || Math.abs(y - startY) > 8) clearPressTimer();
    return false;
  }
  if (!dragging.value) return false;

  const iso = dateAtPoint(x, y);
  const date = parseISODate(iso);
  if (!iso || !date || isDisabled(date)) return true;

  const next = orderedRange(pressAnchor, iso);
  if (next[0] !== tuple.value[0] || next[1] !== tuple.value[1]) {
    haptic(2);
    emitValue(next, false);
  }
  return true;
}

function endGesture(x: number, y: number) {
  clearPressTimer();

  if (dragging.value) {
    dragging.value = false;
    suppressClick = true;
    emit('select', tuple.value);
    return;
  }

  // Not a range drag, so a decisive horizontal swipe pages the month.
  const dx = x - startX;
  const dy = y - startY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    suppressClick = true;
    page(dx < 0 ? 1 : -1);
  }
}

function onPointerDown(event: PointerEvent) {
  if (event.pointerType === 'touch') return; // handled by the touch listeners
  beginGesture(event.clientX, event.clientY);
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return;
  moveGesture(event.clientX, event.clientY);
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerType === 'touch') return;
  endGesture(event.clientX, event.clientY);
}

/*
 * Touch runs on touch events: a browser that decides the drag is a scroll fires
 * pointercancel and the range drag dies mid-gesture, while touchmove keeps
 * firing and preventDefault stops the scroll from ever starting.
 */
function onTouchStart(event: TouchEvent) {
  const touch = event.touches[0];
  if (!touch || event.touches.length > 1) return;
  beginGesture(touch.clientX, touch.clientY);
}

function onTouchMove(event: TouchEvent) {
  const touch = event.touches[0];
  if (!touch) return;
  if (moveGesture(touch.clientX, touch.clientY) && event.cancelable) event.preventDefault();
}

function onTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0];
  endGesture(touch?.clientX ?? startX, touch?.clientY ?? startY);
}

function onCellClick(date: Date) {
  // A completed drag or swipe also produces a click; ignore that one.
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  select(date);
}

onUnmounted(clearPressTimer);

/* --------------------------------------------------------------------- view */

const picking = ref(false);
const years = computed(() => {
  const current = view.value.getFullYear();
  const from = minDate.value?.getFullYear() ?? current - 100;
  const to = maxDate.value?.getFullYear() ?? current + 10;
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
});
const months = computed(() =>
  Array.from({ length: 12 }, (_, index) =>
    new Intl.DateTimeFormat(locale.value, { month: 'short' }).format(new Date(2024, index, 1)),
  ),
);

const editingHint = computed(() => {
  if (!props.range) return '';
  if (editing.value) return `Tap a day to move the ${editing.value}`;
  if (rangeStart.value && !rangeEnd.value) return 'Tap another day to finish the range';
  if (hasFullRange.value) return 'Tap either end to move it, or hold a day to redraw';
  return 'Tap a day, or hold and drag to select a range';
});

function isEndpoint(date: Date) {
  return isSameDay(date, rangeStart.value) || isSameDay(date, rangeEnd.value);
}

function bandStyle(day: { date: Date }, index: number) {
  if (!props.range || !hasFullRange.value) return {};
  const time = startOfDay(day.date).getTime();
  const from = rangeStart.value!.getTime();
  const to = rangeEnd.value!.getTime();
  if (time < from || time > to || from === to) return {};

  const roundLeft = time === from || index % 7 === 0;
  const roundRight = time === to || index % 7 === 6;
  return {
    backgroundColor: `color-mix(in srgb, ${config.value.colors.accent} 18%, transparent)`,
    borderTopLeftRadius: roundLeft ? '9999px' : '0',
    borderBottomLeftRadius: roundLeft ? '9999px' : '0',
    borderTopRightRadius: roundRight ? '9999px' : '0',
    borderBottomRightRadius: roundRight ? '9999px' : '0',
  } as Record<string, string>;
}

function cellStyle(day: { date: Date; inMonth: boolean; isToday: boolean }) {
  const c = config.value.colors;
  const size = settings.value.cellSize;
  const isSelected = props.range
    ? isEndpoint(day.date)
    : isSameDay(day.date, selected.value);
  const disabled = isDisabled(day.date);
  const isEditing =
    props.range &&
    ((editing.value === 'start' && isSameDay(day.date, rangeStart.value)) ||
      (editing.value === 'end' && isSameDay(day.date, rangeEnd.value)));

  return {
    width: '100%',
    height: `${size}px`,
    borderRadius: '9999px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isSelected ? c.accent : 'transparent',
    color: isSelected ? '#ffffff' : day.inMonth ? c.text : c.placeholder,
    opacity: disabled ? '0.3' : '1',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: !isSelected && day.isToday ? `1px solid ${c.accent}` : '1px solid transparent',
    boxShadow: isEditing ? `0 0 0 3px ${c.ring}` : 'none',
    transition: `background-color ${config.value.duration}ms ease, box-shadow ${config.value.duration}ms ease`,
  } as Record<string, string>;
}
</script>

<template>
  <div class="w-full select-none">
    <!-- Month header -->
    <div class="flex items-center justify-between gap-2 mb-2">
      <button
        type="button"
        class="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
        :aria-expanded="picking"
        @click="picking = !picking"
      >
        <Text variant="headline" as="span">{{ title }}</Text>
        <ChevronRight
          :size="16"
          class="text-gray-500 transition-transform"
          :style="{ transform: picking ? 'rotate(90deg)' : 'rotate(0deg)' }"
        />
      </button>

      <div v-if="!picking" class="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous month"
          :disabled="!canPage(-1)"
          class="w-9 h-9 rounded-full flex items-center justify-center text-gray-300 hover:bg-gray-800 disabled:opacity-30 transition-colors"
          @click="page(-1)"
        >
          <ChevronLeft :size="20" />
        </button>
        <button
          type="button"
          aria-label="Next month"
          :disabled="!canPage(1)"
          class="w-9 h-9 rounded-full flex items-center justify-center text-gray-300 hover:bg-gray-800 disabled:opacity-30 transition-colors"
          @click="page(1)"
        >
          <ChevronRight :size="20" />
        </button>
      </div>
    </div>

    <!-- Year + month jump -->
    <div v-if="picking" class="space-y-3">
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="(name, index) in months"
          :key="name"
          type="button"
          class="py-2 rounded-lg transition-colors"
          :style="{
            backgroundColor: index === view.getMonth() ? config.colors.accent : config.colors.field,
          }"
          @click="view = new Date(view.getFullYear(), index, 1)"
        >
          <Text variant="footnote" as="span">{{ name }}</Text>
        </button>
      </div>
      <div class="flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="year in years"
          :key="year"
          type="button"
          class="px-3 py-1.5 rounded-lg shrink-0 transition-colors"
          :style="{
            backgroundColor: year === view.getFullYear() ? config.colors.accent : config.colors.field,
          }"
          @click="view = new Date(year, view.getMonth(), 1)"
        >
          <Text variant="footnote" as="span" numeric>{{ year }}</Text>
        </button>
      </div>
      <button
        type="button"
        class="w-full py-2 rounded-lg"
        :style="{ backgroundColor: config.colors.field }"
        @click="picking = false"
      >
        <Text variant="footnote" as="span" color="accent">Done</Text>
      </button>
    </div>

    <!-- Grid -->
    <div v-else>
      <div class="grid grid-cols-7 mb-1">
        <div v-for="(day, index) in labels" :key="index" class="text-center">
          <Text variant="caption2" as="span" color="tertiary">{{ day }}</Text>
        </div>
      </div>

      <Transition :name="direction > 0 ? 'cal-next' : 'cal-prev'" mode="out-in">
        <div
          :key="title"
          class="grid grid-cols-7 gap-y-1"
          :style="{ touchAction: dragging ? 'none' : 'pan-y' }"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @touchstart.passive="onTouchStart"
          @touchmove="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <div v-for="(day, index) in days" :key="day.iso" :style="bandStyle(day, index)">
            <button
              type="button"
              :data-date="day.iso"
              :disabled="isDisabled(day.date)"
              :aria-current="day.isToday ? 'date' : undefined"
              :aria-pressed="range ? isEndpoint(day.date) : isSameDay(day.date, selected)"
              :style="cellStyle(day)"
              @click="onCellClick(day.date)"
            >
              <Text variant="callout" as="span" numeric color="inherit">{{ day.day }}</Text>
            </button>
          </div>
        </div>
      </Transition>

      <div v-if="range" class="mt-2 text-center">
        <Text variant="caption" :color="editing ? 'accent' : 'tertiary'">{{ editingHint }}</Text>
      </div>

      <button
        v-if="showToday"
        type="button"
        class="w-full mt-2 py-2 rounded-lg"
        :style="{ backgroundColor: config.colors.field }"
        @click="selectToday"
      >
        <Text variant="footnote" as="span" color="accent">Today</Text>
      </button>
    </div>
  </div>
</template>

<style scoped>
.cal-next-enter-active,
.cal-next-leave-active,
.cal-prev-enter-active,
.cal-prev-leave-active {
  transition: transform 180ms cubic-bezier(0.32, 0.72, 0, 1), opacity 180ms ease;
}
.cal-next-enter-from {
  transform: translateX(18%);
  opacity: 0;
}
.cal-next-leave-to {
  transform: translateX(-18%);
  opacity: 0;
}
.cal-prev-enter-from {
  transform: translateX(-18%);
  opacity: 0;
}
.cal-prev-leave-to {
  transform: translateX(18%);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .cal-next-enter-active,
  .cal-next-leave-active,
  .cal-prev-enter-active,
  .cal-prev-leave-active {
    transition: none;
  }
}
</style>
