<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import Text from '../Text.vue';
import { useFormConfig } from '../../../composables/useFormConfig';
import { localeUses24Hour, parseISOTime } from '../../../composables/useDateTime';

/**
 * Drum picker built on CSS scroll snapping, so the momentum and rubber-banding
 * are the platform's own rather than a physics approximation.
 */
const props = defineProps<{
  /** HH:mm, 24-hour. */
  modelValue?: string;
  use24Hour?: boolean;
  minuteStep?: number;
  locale?: string;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>();

const { config } = useFormConfig();
const settings = computed(() => config.value.datetime);
const itemHeight = computed(() => settings.value.wheelItemHeight);
const visible = computed(() => Math.max(3, settings.value.wheelVisibleItems | 1));
const padding = computed(() => ((visible.value - 1) / 2) * itemHeight.value);

const use24Hour = computed(() => {
  if (props.use24Hour !== undefined) return props.use24Hour;
  const configured = settings.value.use24Hour;
  return configured === 'auto'
    ? localeUses24Hour(props.locale ?? settings.value.locale)
    : configured;
});
const minuteStep = computed(() => props.minuteStep ?? settings.value.minuteStep);

const parsed = computed(() => parseISOTime(props.modelValue) ?? { hour: 9, minute: 0 });
const hour = computed(() => parsed.value.hour);
const minute = computed(() => parsed.value.minute);

const hours = computed(() =>
  use24Hour.value
    ? Array.from({ length: 24 }, (_, index) => index)
    : Array.from({ length: 12 }, (_, index) => index + 1),
);
const minutes = computed(() =>
  Array.from({ length: Math.ceil(60 / minuteStep.value) }, (_, index) => index * minuteStep.value),
);
const meridiems = ['AM', 'PM'];

const hourIndex = computed(() =>
  use24Hour.value ? hour.value : ((hour.value % 12) || 12) - 1,
);
const minuteIndex = computed(() => {
  let nearest = 0;
  minutes.value.forEach((value, index) => {
    if (Math.abs(value - minute.value) < Math.abs((minutes.value[nearest] ?? 0) - minute.value)) {
      nearest = index;
    }
  });
  return nearest;
});
const meridiemIndex = computed(() => (hour.value < 12 ? 0 : 1));

const hourEl = ref<HTMLElement | null>(null);
const minuteEl = ref<HTMLElement | null>(null);
const meridiemEl = ref<HTMLElement | null>(null);

let syncing = 0;

function haptic() {
  if (!settings.value.hapticOnScroll || !config.value.haptics) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(2);
  } catch {
    /* ignore */
  }
}

function emitTime(nextHour: number, nextMinute: number) {
  const value = `${String(nextHour).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`;
  if (value === props.modelValue) return;
  emit('update:modelValue', value);
  emit('change', value);
}

function compose(options: { hourIndex?: number; minuteIndex?: number; meridiemIndex?: number }) {
  const h = options.hourIndex ?? hourIndex.value;
  const m = options.minuteIndex ?? minuteIndex.value;
  const period = options.meridiemIndex ?? meridiemIndex.value;

  const nextHour = use24Hour.value
    ? (hours.value[h] ?? 0)
    : ((hours.value[h] ?? 12) % 12) + period * 12;
  emitTime(nextHour, minutes.value[m] ?? 0);
}

function scrollToIndex(el: HTMLElement | null, index: number, smooth: boolean) {
  if (!el) return;
  const top = index * itemHeight.value;
  if (Math.abs(el.scrollTop - top) < 1) return;
  syncing++;
  el.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  window.setTimeout(() => {
    syncing = Math.max(0, syncing - 1);
  }, smooth ? 320 : 60);
}

function indexFrom(el: HTMLElement, length: number) {
  return Math.min(length - 1, Math.max(0, Math.round(el.scrollTop / itemHeight.value)));
}

function onScroll(column: 'hour' | 'minute' | 'meridiem', event: Event) {
  if (syncing > 0) return;
  const el = event.target as HTMLElement;

  if (column === 'hour') {
    const index = indexFrom(el, hours.value.length);
    if (index === hourIndex.value) return;
    haptic();
    compose({ hourIndex: index });
  } else if (column === 'minute') {
    const index = indexFrom(el, minutes.value.length);
    if (index === minuteIndex.value) return;
    haptic();
    compose({ minuteIndex: index });
  } else {
    const index = indexFrom(el, meridiems.length);
    if (index === meridiemIndex.value) return;
    haptic();
    compose({ meridiemIndex: index });
  }
}

function syncAll(smooth = false) {
  scrollToIndex(hourEl.value, hourIndex.value, smooth);
  scrollToIndex(minuteEl.value, minuteIndex.value, smooth);
  scrollToIndex(meridiemEl.value, meridiemIndex.value, smooth);
}

onMounted(() => syncAll(false));
watch([hourIndex, minuteIndex, meridiemIndex, use24Hour, minuteStep], () => syncAll(false));

function onKeydown(event: KeyboardEvent, column: 'hour' | 'minute' | 'meridiem') {
  const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  if (column === 'hour') {
    compose({ hourIndex: Math.min(hours.value.length - 1, Math.max(0, hourIndex.value + step)) });
  } else if (column === 'minute') {
    compose({
      minuteIndex: Math.min(minutes.value.length - 1, Math.max(0, minuteIndex.value + step)),
    });
  } else {
    compose({ meridiemIndex: Math.min(1, Math.max(0, meridiemIndex.value + step)) });
  }
}

const columnStyle = computed(() => ({
  height: `${itemHeight.value * visible.value}px`,
  paddingTop: `${padding.value}px`,
  paddingBottom: `${padding.value}px`,
}));

function itemStyle(active: boolean) {
  return {
    height: `${itemHeight.value}px`,
    scrollSnapAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: active ? '1' : '0.45',
    transition: 'opacity 150ms ease',
  } as Record<string, string>;
}
</script>

<template>
  <div class="relative w-full select-none">
    <!-- Selection band sits behind the columns -->
    <div
      class="absolute left-0 right-0 pointer-events-none rounded-xl"
      :style="{
        top: `${padding}px`,
        height: `${itemHeight}px`,
        backgroundColor: config.colors.field,
      }"
    />

    <div class="relative flex items-stretch justify-center gap-1">
      <div
        ref="hourEl"
        class="wheel-column"
        role="listbox"
        aria-label="Hour"
        tabindex="0"
        :style="columnStyle"
        @scroll.passive="onScroll('hour', $event)"
        @keydown="onKeydown($event, 'hour')"
      >
        <div
          v-for="(value, index) in hours"
          :key="value"
          :style="itemStyle(index === hourIndex)"
          role="option"
          :aria-selected="index === hourIndex"
          @click="compose({ hourIndex: index })"
        >
          <Text variant="title3" as="span" numeric>{{ String(value).padStart(2, '0') }}</Text>
        </div>
      </div>

      <div class="flex items-center" :style="{ height: `${itemHeight * visible}px` }">
        <Text variant="title3" as="span" color="tertiary">:</Text>
      </div>

      <div
        ref="minuteEl"
        class="wheel-column"
        role="listbox"
        aria-label="Minute"
        tabindex="0"
        :style="columnStyle"
        @scroll.passive="onScroll('minute', $event)"
        @keydown="onKeydown($event, 'minute')"
      >
        <div
          v-for="(value, index) in minutes"
          :key="value"
          :style="itemStyle(index === minuteIndex)"
          role="option"
          :aria-selected="index === minuteIndex"
          @click="compose({ minuteIndex: index })"
        >
          <Text variant="title3" as="span" numeric>{{ String(value).padStart(2, '0') }}</Text>
        </div>
      </div>

      <div
        v-if="!use24Hour"
        ref="meridiemEl"
        class="wheel-column"
        role="listbox"
        aria-label="AM or PM"
        tabindex="0"
        :style="columnStyle"
        @scroll.passive="onScroll('meridiem', $event)"
        @keydown="onKeydown($event, 'meridiem')"
      >
        <div
          v-for="(value, index) in meridiems"
          :key="value"
          :style="itemStyle(index === meridiemIndex)"
          role="option"
          :aria-selected="index === meridiemIndex"
          @click="compose({ meridiemIndex: index })"
        >
          <Text variant="headline" as="span">{{ value }}</Text>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wheel-column {
  flex: 1 1 0;
  min-width: 0;
  max-width: 96px;
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  scrollbar-width: none;
  outline: none;
  /* Fade the rows away from the centre band. */
  mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    black 22%,
    black 78%,
    transparent 100%
  );
}
.wheel-column::-webkit-scrollbar {
  display: none;
}
.wheel-column:focus-visible {
  box-shadow: inset 0 0 0 2px rgb(96 165 250 / 0.6);
  border-radius: 12px;
}
</style>
