<script setup lang="ts">
import { computed, ref } from 'vue';
import FieldShell from './FieldShell.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useFormConfig } from '../../../composables/useFormConfig';
import type { ControlSize } from '../../../config/forms';

export interface Props extends FieldProps {
  modelValue?: boolean;
  size?: ControlSize;
  /** 'inline' is the settings-row layout; 'stacked' puts the switch under the label. */
  layout?: 'inline' | 'stacked';
  onColor?: string;
  offColor?: string;
}

const props = withDefaults(defineProps<Props>(), { layout: 'inline' });
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; change: [value: boolean] }>();

const { id, value, error, disabled: isDisabled, describedBy, onInput, setTouched } =
  useField<boolean>(props, emit as (event: 'update:modelValue', value: boolean) => void, {
    defaultValue: false,
  });

const { config, tokensFor } = useFormConfig();
const tokens = computed(() => tokensFor(props.size));

const travel = computed(() => tokens.value.switchWidth - tokens.value.switchHeight);
const thumbSize = computed(() => tokens.value.switchHeight - tokens.value.switchPadding * 2);

const dragging = ref(false);
const dragOffset = ref(0);
let pointerId: number | null = null;
let startX = 0;
let startOffset = 0;
let moved = false;
// A pointer sequence also produces a click; the flag keeps a tap from toggling twice,
// while still letting a click from the <label> (or assistive tech) through.
let handledByPointer = false;

const offset = computed(() =>
  dragging.value ? dragOffset.value : value.value ? travel.value : 0,
);

function haptic() {
  if (!config.value.haptics) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(6);
  } catch {
    /* ignore */
  }
}

function commit(next: boolean) {
  if (next !== value.value) {
    haptic();
    onInput(next);
    emit('change', next);
  }
  setTouched(true);
}

function onPointerDown(event: PointerEvent) {
  if (isDisabled.value) return;
  pointerId = event.pointerId;
  startX = event.clientX;
  startOffset = value.value ? travel.value : 0;
  dragOffset.value = startOffset;
  moved = false;
  dragging.value = true;
  try {
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  } catch {
    /* the document listeners below carry the drag regardless */
  }
  document.addEventListener('pointermove', onPointerMove);
  document.addEventListener('pointerup', onPointerUp);
  document.addEventListener('pointercancel', onPointerUp);
}

function onPointerMove(event: PointerEvent) {
  if (pointerId !== null && event.pointerId !== pointerId) return;
  const dx = event.clientX - startX;
  if (Math.abs(dx) > 3) moved = true;
  dragOffset.value = Math.min(Math.max(startOffset + dx, 0), travel.value);
}

function onPointerUp(event: PointerEvent) {
  if (pointerId !== null && event.pointerId !== pointerId) return;
  cleanup();
  handledByPointer = true;
  // A tap toggles; a drag lands on whichever side the thumb finished nearest.
  commit(moved ? dragOffset.value > travel.value / 2 : !value.value);
  dragging.value = false;
}

function onClick() {
  if (handledByPointer) {
    handledByPointer = false;
    return;
  }
  if (!isDisabled.value) commit(!value.value);
}

function cleanup() {
  document.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('pointerup', onPointerUp);
  document.removeEventListener('pointercancel', onPointerUp);
  pointerId = null;
}

function onKeydown(event: KeyboardEvent) {
  if (isDisabled.value) return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    commit(!value.value);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    commit(true);
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    commit(false);
  }
}

const trackStyle = computed(() => {
  const t = tokens.value;
  const c = config.value;
  const on = props.onColor ?? c.colors.trackOn;
  const off = props.offColor ?? c.colors.track;
  return {
    position: 'relative',
    display: 'block',
    width: `${t.switchWidth}px`,
    height: `${t.switchHeight}px`,
    padding: `${t.switchPadding}px`,
    borderRadius: `${t.switchHeight / 2}px`,
    backgroundColor: value.value ? on : off,
    cursor: isDisabled.value ? 'not-allowed' : 'pointer',
    touchAction: 'none',
    transition: dragging.value ? 'none' : `background-color ${config.value.duration}ms ease`,
    boxShadow: error.value ? `0 0 0 ${c.ringWidth}px ${c.colors.ringError}` : undefined,
  } as Record<string, string>;
});

const thumbStyle = computed(() => ({
  width: `${thumbSize.value}px`,
  height: `${thumbSize.value}px`,
  borderRadius: '9999px',
  backgroundColor: config.value.colors.thumb,
  transform: `translate3d(${offset.value}px, 0, 0)`,
  transition: dragging.value
    ? 'none'
    : `transform ${config.value.duration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
  willChange: 'transform',
}));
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
    :layout="layout"
    :disabled="isDisabled"
  >
    <button
      :id="id"
      type="button"
      role="switch"
      :aria-checked="value"
      :aria-describedby="describedBy"
      :aria-invalid="!!error || undefined"
      :disabled="isDisabled"
      :style="trackStyle"
      class="outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
      @pointerdown="onPointerDown"
      @click="onClick"
      @keydown="onKeydown"
    >
      <span :style="thumbStyle" class="block" />
    </button>
  </FieldShell>
</template>
