<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import FieldShell from './FieldShell.vue';
import { useField, type FieldProps } from '../../../composables/useForm';
import { useFormConfig } from '../../../composables/useFormConfig';
import { useTypography } from '../../../composables/useTypography';
import type { ControlSize, ControlVariant } from '../../../config/forms';
import type { VariantToken } from '../../../config/typography';

export type PinMode = 'numeric' | 'alpha' | 'alphanumeric';

export interface Props extends FieldProps {
  modelValue?: string;
  /** Total cells. Ignored when `groups` is given. */
  length?: number;
  /** Cells per group: [3, 3] renders ___-___, [2, 2, 2] renders __-__-__. */
  groups?: number[];
  /** Rendered between groups. Pass '' to leave a plain gap. */
  separator?: string;
  mode?: PinMode;
  /** Characters to keep, overriding `mode` entirely. */
  allow?: RegExp;
  /** Letters are upper-cased by default; numeric codes are unaffected. */
  uppercase?: boolean;
  mask?: boolean;
  maskChar?: string;
  /** Shown in empty cells. */
  placeholder?: string;
  size?: ControlSize;
  variant?: ControlVariant;
  cellWidth?: number;
  cellHeight?: number;
  gap?: number;
  /** Cells shrink to fit the available width, but never below this. */
  minCellWidth?: number;
  autofocus?: boolean;
  readonly?: boolean;
  /** iOS and Android fill SMS codes into this. */
  autocomplete?: string;
  hapticOnComplete?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  length: 6,
  separator: '-',
  mode: 'numeric',
  uppercase: true,
  maskChar: '•',
  placeholder: '',
  autocomplete: 'one-time-code',
  minCellWidth: 16,
  hapticOnComplete: true,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  /** Fired once the last cell is filled. */
  complete: [value: string];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const { id, value, error, hasError, disabled: isDisabled, describedBy, onInput, onBlur } =
  useField<string>(props, emit as (event: 'update:modelValue', value: string) => void, {
    defaultValue: '',
  });

const { config, tokensFor } = useFormConfig();
const typography = useTypography();

const inputRef = ref<HTMLInputElement | null>(null);
const focused = ref(false);

const tokens = computed(() => tokensFor(props.size));
const variant = computed(() => props.variant ?? config.value.variant);

const groups = computed(() => {
  if (props.groups?.length) return props.groups.filter((count) => count > 0);
  return [props.length];
});
const length = computed(() => groups.value.reduce((total, count) => total + count, 0));

const ALLOWED: Record<PinMode, RegExp> = {
  numeric: /[0-9]/,
  alpha: /[a-zA-Z]/,
  alphanumeric: /[a-zA-Z0-9]/,
};

const allowed = computed(() => props.allow ?? ALLOWED[props.mode]);
const text = computed(() => value.value ?? '');
const cells = computed(() => Array.from({ length: length.value }, (_, index) => text.value[index] ?? ''));

/** Where the caret sits: the first empty cell, or the last one when full. */
const activeIndex = computed(() => Math.min(text.value.length, length.value - 1));

function sanitize(raw: string): string {
  const kept = [...raw].filter((char) => allowed.value.test(char)).join('');
  const cased = props.uppercase ? kept.toUpperCase() : kept;
  return cased.slice(0, length.value);
}

function haptic() {
  if (!props.hapticOnComplete || !config.value.haptics) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(8);
  } catch {
    /* ignore */
  }
}

function handleInput(event: Event) {
  const el = event.target as HTMLInputElement;
  const next = sanitize(el.value);
  // Keep the DOM in step when sanitising rejected something.
  if (el.value !== next) el.value = next;
  if (next === text.value) return;

  onInput(next);
  if (next.length === length.value) {
    haptic();
    emit('complete', next);
  }
}

/** One caret at the end keeps editing predictable; there is no mid-code cursor. */
function pinCaret() {
  const el = inputRef.value;
  if (!el) return;
  requestAnimationFrame(() => {
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end);
  });
}

function handleFocus(event: FocusEvent) {
  focused.value = true;
  pinCaret();
  emit('focus', event);
}

function handleBlur(event: FocusEvent) {
  focused.value = false;
  onBlur();
  emit('blur', event);
}

const rowRef = ref<HTMLElement | null>(null);
const available = ref(0);
let observer: ResizeObserver | null = null;

onMounted(() => {
  if (!rowRef.value || typeof ResizeObserver === 'undefined') return;
  observer = new ResizeObserver(([entry]) => {
    available.value = entry?.contentRect.width ?? 0;
  });
  observer.observe(rowRef.value);
});

onBeforeUnmount(() => observer?.disconnect());

const gapSize = computed(() => props.gap ?? Math.round(tokens.value.gap * 1.2));
const preferredWidth = computed(
  () => props.cellWidth ?? Math.round(tokens.value.minHeight * 0.86),
);

/**
 * A twelve cell code does not fit a phone at the preferred size, and wrapping
 * strands separators at the start of a line. Narrowing the cells keeps the code
 * on one line, aligned, which is how a licence key is meant to read.
 */
const cellSize = computed(() => {
  const preferredGap = gapSize.value;
  const preferred = preferredWidth.value;
  const height = props.cellHeight ?? tokens.value.minHeight;

  const overhead = (gap: number) =>
    (length.value - 1) * gap + (props.separator ? (groups.value.length - 1) * (gap + 8) : 0);

  if (available.value <= 0 || length.value * preferred + overhead(preferredGap) <= available.value) {
    return { width: preferred, height, gap: preferredGap };
  }

  // Out of room: close the gaps up first, since a tight gap costs less
  // legibility than a narrow cell, then shrink the cells for what is left.
  const gap = Math.max(3, Math.floor(preferredGap / 2));
  const fits = Math.floor((available.value - overhead(gap)) / length.value);
  const width = Math.max(props.minCellWidth, Math.min(preferred, fits));

  return { width, height, gap };
});

const cellFont = computed<VariantToken>(() => {
  const size = props.size ?? config.value.size;
  if (size === 'sm') return 'headline';
  return size === 'lg' ? 'title2' : 'title3';
});

const charStyle = computed(() => {
  const base = typography.resolve({ variant: cellFont.value, numeric: true, selectable: false }).style;
  const tokenSize = parseFloat(String(base.fontSize)) || 20;
  return { ...base, fontSize: `${Math.min(tokenSize, Math.round(cellSize.value.width * 0.62))}px` };
});

function cellStyle(index: number) {
  const c = config.value;
  const isActive = focused.value && !isDisabled.value && index === activeIndex.value;
  const border = hasError.value
    ? c.colors.borderError
    : isActive
      ? c.colors.borderFocus
      : c.colors.border;

  const style: Record<string, string> = {
    width: `${cellSize.value.width}px`,
    height: `${cellSize.value.height}px`,
    borderRadius: `${Math.min(tokens.value.radius, Math.round(cellSize.value.width * 0.32))}px`,
    border: `${c.borderWidth}px solid ${border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: '0',
    transition: `border-color ${c.duration}ms ease, box-shadow ${c.duration}ms ease, background-color ${c.duration}ms ease`,
  };
  if (variant.value === 'filled') {
    style.backgroundColor = isDisabled.value ? c.colors.fieldDisabled : c.colors.field;
  }
  if (isActive) {
    style.boxShadow = `0 0 0 ${c.ringWidth}px ${hasError.value ? c.colors.ringError : c.colors.ring}`;
  }
  return style;
}

/** Cell indices per group, so separators can be interleaved. */
const layout = computed(() => {
  let offset = 0;
  return groups.value.map((count) => {
    const indices = Array.from({ length: count }, (_, index) => offset + index);
    offset += count;
    return indices;
  });
});

watch([() => props.groups, () => props.length, () => props.size], () => {
  if (rowRef.value) available.value = rowRef.value.clientWidth;
});

defineExpose({
  focus: () => inputRef.value?.focus(),
  clear: () => onInput(''),
  input: inputRef,
});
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
    <div class="relative" :style="{ opacity: isDisabled ? '0.6' : '1' }">
      <!-- One real input behind the cells: paste, SMS autofill and the mobile
           keyboard all keep working, and there is no focus ping-pong. -->
      <input
        :id="id"
        ref="inputRef"
        class="pin-input"
        :value="text"
        :disabled="isDisabled"
        :readonly="readonly"
        :maxlength="length"
        :autofocus="autofocus"
        :autocomplete="autocomplete"
        :inputmode="mode === 'numeric' ? 'numeric' : 'text'"
        :pattern="mode === 'numeric' ? '[0-9]*' : undefined"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        :aria-required="required || undefined"
        autocapitalize="characters"
        autocorrect="off"
        spellcheck="false"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @click="pinCaret"
        @select="pinCaret"
        @keyup="pinCaret"
      />

      <div
        ref="rowRef"
        class="flex items-center"
        :style="{ gap: `${cellSize.gap}px` }"
        aria-hidden="true"
      >
        <!-- Separator lives inside its group so the two wrap together. -->
        <div
          v-for="(indices, group) in layout"
          :key="`group-${group}`"
          class="flex items-center"
          :style="{ gap: `${cellSize.gap}px` }"
        >
          <slot v-if="group > 0" name="separator" :index="group" :separator="separator">
            <span v-if="separator" class="select-none" :style="{ color: config.colors.placeholder }">
              {{ separator }}
            </span>
          </slot>

          <div v-for="index in indices" :key="index" :style="cellStyle(index)">
            <slot name="cell" :index="index" :char="cells[index]" :active="focused && index === activeIndex">
              <span v-if="cells[index]" :style="charStyle">
                {{ mask ? maskChar : cells[index] }}
              </span>
              <span
                v-else-if="focused && index === activeIndex && !readonly"
                class="pin-caret"
                :style="{ backgroundColor: config.colors.accent }"
              />
              <span v-else-if="placeholder" :style="[charStyle, { color: config.colors.placeholder }]">
                {{ placeholder }}
              </span>
            </slot>
          </div>
        </div>
      </div>
    </div>
  </FieldShell>
</template>

<style scoped>
/* Invisible but real: it holds focus, the caret and the keyboard. */
.pin-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  border: none;
  outline: none;
  background: transparent;
  /* Caret and text are drawn by the cells instead. */
  color: transparent;
  caret-color: transparent;
  z-index: 1;
  cursor: pointer;
  font-size: 16px; /* stops iOS zooming on focus */
}

.pin-caret {
  width: 2px;
  height: 45%;
  border-radius: 1px;
  animation: pin-blink 1s steps(2, start) infinite;
}

@keyframes pin-blink {
  to {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pin-caret {
    animation: none;
  }
}
</style>
