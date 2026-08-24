<script setup lang="ts">
import { computed, ref, type ComponentPublicInstance } from 'vue';
import FieldShell from './FieldShell.vue';
import Text from '../Text.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useFormConfig } from '../../../composables/useFormConfig';
import type { ControlSize } from '../../../config/forms';

export type SliderValue = number | [number, number];
export type SliderMark = number | { value: number; label?: string };

export interface Props extends FieldProps {
  modelValue?: SliderValue;
  /** Two thumbs. modelValue becomes a [from, to] tuple. */
  range?: boolean;
  min?: number;
  max?: number;
  step?: number;
  /** Smallest gap allowed between the two thumbs in range mode. */
  minRange?: number;
  size?: ControlSize;
  marks?: SliderMark[];
  /** Land on marks instead of step increments. */
  snapToMarks?: boolean;
  showMarkLabels?: boolean;
  /** Show the current value beside the label. */
  showValue?: boolean;
  formatValue?: (value: number) => string;
  tooltip?: 'never' | 'active' | 'always';
  trackColor?: string;
  fillColor?: string;
  thumbColor?: string;
  /** Tick on every step crossed while dragging. */
  hapticOnStep?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  range: false,
  min: 0,
  max: 100,
  step: 1,
  minRange: 0,
  tooltip: 'active',
  hapticOnStep: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: SliderValue];
  change: [value: SliderValue];
  start: [];
  end: [];
}>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, onBlur } =
  useField<SliderValue>(props, emit as (event: 'update:modelValue', value: SliderValue) => void, {
    defaultValue: props.range ? [props.min, props.max] : props.min,
  });

const { config, tokensFor } = useFormConfig();
const tokens = computed(() => tokensFor(props.size));

const trackRef = ref<HTMLElement | null>(null);
const thumbRefs = ref<HTMLElement[]>([]);
const activeIndex = ref<number | null>(null);
const focusedIndex = ref<number | null>(null);
let pointerId: number | null = null;

/** Both modes work on an array internally; only the emitted shape differs. */
const values = computed<number[]>(() => {
  const current = value.value;
  if (props.range) {
    return Array.isArray(current)
      ? [current[0] ?? props.min, current[1] ?? props.max]
      : [props.min, props.max];
  }
  return [typeof current === 'number' ? current : props.min];
});

const decimals = computed(() => (String(props.step).split('.')[1] ?? '').length);
const markValues = computed(() =>
  (props.marks ?? []).map((mark) => (typeof mark === 'number' ? { value: mark } : mark)),
);

function clamp(value: number) {
  return Math.min(props.max, Math.max(props.min, value));
}

function quantize(raw: number): number {
  if (props.snapToMarks && markValues.value.length) {
    let nearest = markValues.value[0]!.value;
    for (const mark of markValues.value) {
      if (Math.abs(mark.value - raw) < Math.abs(nearest - raw)) nearest = mark.value;
    }
    return clamp(nearest);
  }
  const stepped = Math.round((raw - props.min) / props.step) * props.step + props.min;
  return Number(clamp(stepped).toFixed(decimals.value));
}

function percentOf(value: number) {
  const span = props.max - props.min || 1;
  return ((value - props.min) / span) * 100;
}

function haptic() {
  if (!props.hapticOnStep || !config.value.haptics) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(2);
  } catch {
    /* ignore */
  }
}

function commit(index: number, next: number, notifyChange = false) {
  const current = values.value;
  let target = quantize(next);

  if (props.range) {
    // Thumbs push against each other rather than crossing.
    if (index === 0) target = Math.min(target, (current[1] ?? props.max) - props.minRange);
    else target = Math.max(target, (current[0] ?? props.min) + props.minRange);
  }
  target = clamp(target);
  if (target === current[index]) {
    if (notifyChange) emit('change', value.value as SliderValue);
    return;
  }

  haptic();
  const next2 = [...current];
  next2[index] = target;
  const payload: SliderValue = props.range
    ? [next2[0] ?? props.min, next2[1] ?? props.max]
    : (next2[0] ?? props.min);
  onInput(payload);
  if (notifyChange) emit('change', payload);
}

function valueAt(clientX: number): number {
  const el = trackRef.value;
  if (!el) return props.min;
  const rect = el.getBoundingClientRect();
  const ratio = rect.width ? (clientX - rect.left) / rect.width : 0;
  return quantize(props.min + ratio * (props.max - props.min));
}

function nearestIndex(target: number): number {
  if (!props.range) return 0;
  const [from = props.min, to = props.max] = values.value;
  const distanceFrom = Math.abs(target - from);
  const distanceTo = Math.abs(target - to);
  if (distanceFrom === distanceTo) return target < from ? 0 : 1;
  return distanceFrom < distanceTo ? 0 : 1;
}

function onPointerDown(event: PointerEvent) {
  if (isDisabled.value) return;
  event.preventDefault();
  const target = valueAt(event.clientX);
  const index = nearestIndex(target);
  activeIndex.value = index;
  pointerId = event.pointerId;
  commit(index, target);
  thumbRefs.value[index]?.focus();

  document.addEventListener('pointermove', onPointerMove, { passive: false });
  document.addEventListener('pointerup', onPointerUp);
  document.addEventListener('pointercancel', onPointerUp);
  emit('start');
}

function onPointerMove(event: PointerEvent) {
  if (pointerId !== null && event.pointerId !== pointerId) return;
  if (activeIndex.value === null) return;
  event.preventDefault();
  commit(activeIndex.value, valueAt(event.clientX));
}

function onPointerUp(event: PointerEvent) {
  if (pointerId !== null && event.pointerId !== pointerId) return;
  document.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('pointerup', onPointerUp);
  document.removeEventListener('pointercancel', onPointerUp);
  pointerId = null;
  activeIndex.value = null;
  emit('change', value.value as SliderValue);
  emit('end');
  // Releasing is this control's equivalent of blurring: it settles and validates.
  onBlur();
}

function onKeydown(event: KeyboardEvent, index: number) {
  if (isDisabled.value) return;
  const current = values.value[index] ?? props.min;
  const large = props.step * 10;
  const moves: Record<string, number | undefined> = {
    ArrowRight: props.step,
    ArrowUp: props.step,
    ArrowLeft: -props.step,
    ArrowDown: -props.step,
    PageUp: large,
    PageDown: -large,
  };

  if (event.key === 'Home') {
    event.preventDefault();
    commit(index, props.min, true);
    return;
  }
  if (event.key === 'End') {
    event.preventDefault();
    commit(index, props.max, true);
    return;
  }
  const delta = moves[event.key];
  if (delta === undefined) return;
  event.preventDefault();
  commit(index, current + delta, true);
}

const format = computed(() => props.formatValue ?? ((value: number) => String(value)));
const displayValue = computed(() =>
  props.range
    ? `${format.value(values.value[0] ?? props.min)} - ${format.value(values.value[1] ?? props.max)}`
    : format.value(values.value[0] ?? props.min),
);

const fillStyle = computed(() => {
  const start = props.range ? percentOf(values.value[0] ?? props.min) : 0;
  const end = percentOf(props.range ? (values.value[1] ?? props.max) : (values.value[0] ?? props.min));
  return {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    left: `${start}%`,
    width: `${Math.max(0, end - start)}%`,
    height: `${tokens.value.trackHeight}px`,
    borderRadius: '9999px',
    backgroundColor: hasError.value
      ? config.value.colors.borderError
      : (props.fillColor ?? config.value.colors.accent),
  } as Record<string, string>;
});

const railStyle = computed(() => ({
  position: 'absolute',
  top: '50%',
  left: '0',
  right: '0',
  transform: 'translateY(-50%)',
  height: `${tokens.value.trackHeight}px`,
  borderRadius: '9999px',
  backgroundColor: props.trackColor ?? config.value.colors.track,
}) as Record<string, string>);

function thumbStyle(index: number) {
  const size = tokens.value.thumbSize;
  return {
    position: 'absolute',
    top: '50%',
    left: `${percentOf(values.value[index] ?? props.min)}%`,
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: `${-size / 2}px`,
    transform: `translateY(-50%) scale(${activeIndex.value === index ? 1.1 : 1})`,
    borderRadius: '9999px',
    backgroundColor: props.thumbColor ?? config.value.colors.thumb,
    boxShadow:
      focusedIndex.value === index
        ? `0 1px 3px rgba(0,0,0,0.3), 0 0 0 ${config.value.ringWidth}px ${config.value.colors.ring}`
        : '0 1px 3px rgba(0, 0, 0, 0.3)',
    cursor: isDisabled.value ? 'not-allowed' : 'grab',
    touchAction: 'none',
    transition: activeIndex.value === index ? 'none' : `transform ${config.value.duration}ms ease`,
  } as Record<string, string>;
}

function tooltipVisible(index: number) {
  if (props.tooltip === 'never') return false;
  if (props.tooltip === 'always') return true;
  return activeIndex.value === index || focusedIndex.value === index;
}

function setThumbRef(el: Element | ComponentPublicInstance | null, index: number) {
  if (el instanceof HTMLElement) thumbRefs.value[index] = el;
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
    <template v-if="showValue" #trailing>
      <Text :variant="tokens.messageFont" color="secondary" numeric>{{ displayValue }}</Text>
    </template>

    <div class="w-full">
      <div
        ref="trackRef"
        class="relative w-full"
        :style="{ height: `${tokens.thumbSize + 8}px`, touchAction: 'none' }"
        @pointerdown="onPointerDown"
      >
        <div :style="railStyle" />
        <div :style="fillStyle" />

        <span
          v-for="mark in markValues"
          :key="`mark-${mark.value}`"
          class="absolute rounded-full"
          :style="{
            top: '50%',
            left: `${percentOf(mark.value)}%`,
            width: '3px',
            height: '3px',
            marginLeft: '-1.5px',
            transform: 'translateY(-50%)',
            backgroundColor: config.colors.placeholder,
          }"
        />

        <button
          v-for="(current, index) in values"
          :key="`thumb-${index}`"
          :ref="(el) => setThumbRef(el, index)"
          type="button"
          role="slider"
          :aria-label="range ? (index === 0 ? 'Minimum' : 'Maximum') : label"
          :aria-labelledby="label && !range ? `${id}-label` : undefined"
          :aria-valuemin="range && index === 1 ? values[0] : min"
          :aria-valuemax="range && index === 0 ? values[1] : max"
          :aria-valuenow="current"
          :aria-valuetext="format(current)"
          :aria-describedby="describedBy"
          :aria-orientation="'horizontal'"
          :disabled="isDisabled"
          :style="thumbStyle(index)"
          class="outline-none"
          @keydown="onKeydown($event, index)"
          @focus="focusedIndex = index"
          @blur="((focusedIndex = null), onBlur())"
        >
          <span
            v-if="tooltipVisible(index)"
            class="absolute left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md whitespace-nowrap pointer-events-none"
            :style="{
              bottom: `${tokens.thumbSize + 4}px`,
              backgroundColor: config.colors.field,
              border: `1px solid ${config.colors.border}`,
            }"
          >
            <Text variant="caption2" color="primary" numeric>{{ format(current) }}</Text>
          </span>
        </button>
      </div>

      <div v-if="showMarkLabels && markValues.length" class="relative h-4">
        <span
          v-for="mark in markValues"
          :key="`label-${mark.value}`"
          class="absolute -translate-x-1/2 whitespace-nowrap"
          :style="{ left: `${percentOf(mark.value)}%` }"
        >
          <Text variant="caption2" color="tertiary" numeric>
            {{ mark.label ?? format(mark.value) }}
          </Text>
        </span>
      </div>
    </div>
  </FieldShell>
</template>
