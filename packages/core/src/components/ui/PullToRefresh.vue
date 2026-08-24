<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';

export type PullEdge = 'top' | 'bottom';
export type PullMode = 'content' | 'overlay';

export interface Props {
  /**
   * Refresh handler. Either return a promise, or declare a `done` parameter and
   * call it when finished. Also bindable as @refresh.
   */
  onRefresh?: (done: () => void) => unknown;
  /** Controlled refreshing state, `v-model:refreshing`. Set it true to refresh programmatically. */
  refreshing?: boolean;
  disabled?: boolean;
  /** Pull down from the top, or up from the bottom (load-more). */
  edge?: PullEdge;
  /** 'content' pushes the list down with the finger, 'overlay' floats the indicator over it. */
  mode?: PullMode;
  /** Distance (px) at which the pull arms. */
  threshold?: number;
  /** Hard ceiling for the damped pull distance. */
  maxPull?: number;
  /** 0-1: lower drags heavier. */
  resistance?: number;
  /** Where the indicator rests while refreshing. Defaults to `threshold`. */
  holdDistance?: number;
  /** Pointer travel before the gesture is claimed from the scroller. */
  activationDistance?: number;
  snapDuration?: number;
  /** Minimum time the spinner stays up, so quick refreshes don't flash. */
  minDuration?: number;
  /** Safety net (ms) if the handler never settles. 0 disables. */
  timeout?: number;
  indicatorSize?: number;
  spinnerSize?: number;
  showLabel?: boolean;
  pullText?: string;
  releaseText?: string;
  refreshingText?: string;
  hapticOnArm?: boolean;
  /** Suppress the browser's own overscroll bounce while pulling. */
  lockOverscroll?: boolean;
  /** Scrollable element to watch. Defaults to the nearest scrollable ancestor (or the window). */
  scroller?: HTMLElement | null;
  containerClass?: string;
  indicatorClass?: string;
  spinnerClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  refreshing: undefined,
  disabled: false,
  edge: 'top',
  mode: 'content',
  threshold: 64,
  maxPull: 180,
  resistance: 1,
  holdDistance: undefined,
  activationDistance: 3,
  snapDuration: 320,
  minDuration: 500,
  timeout: 15000,
  indicatorSize: 44,
  spinnerSize: 22,
  showLabel: false,
  pullText: 'Pull to refresh',
  releaseText: 'Release to refresh',
  refreshingText: 'Refreshing...',
  hapticOnArm: true,
  lockOverscroll: true,
  scroller: null,
  containerClass: '',
  indicatorClass: '',
  spinnerClass: '',
});

const emit = defineEmits<{
  'update:refreshing': [value: boolean];
  'pull': [payload: { distance: number; progress: number }];
  'armed': [];
  'start': [];
  'end': [];
  'cancel': [];
}>();

const rootRef = ref<HTMLElement | null>(null);

const distance = ref(0);
const isPulling = ref(false);
const isArmed = ref(false);
const isRefreshing = ref(false);
const isAnimating = ref(false);

let scrollEl: HTMLElement | null = null;
let pointerId: number | null = null;
let startX = 0;
let startY = 0;
let engaged = false;
let aborted = false;
let previousUserSelect: string | null = null;
let refreshStartedAt = 0;
let settled = false;
let animateTimer: ReturnType<typeof setTimeout> | null = null;
let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
let previousOverscroll: string | null = null;

const easing = 'cubic-bezier(0.32, 0.72, 0, 1)';

const restDistance = computed(() => props.holdDistance ?? props.threshold);
const progress = computed(() => Math.min(1, distance.value / Math.max(1, props.threshold)));
const isBottom = computed(() => props.edge === 'bottom');

const statusText = computed(() => {
  if (isRefreshing.value) return props.refreshingText;
  return isArmed.value ? props.releaseText : props.pullText;
});

/** Everything the #indicator slot needs to render its own thing. */
const indicatorProps = computed(() => ({
  distance: distance.value,
  progress: progress.value,
  armed: isArmed.value,
  refreshing: isRefreshing.value,
  pulling: isPulling.value,
  text: statusText.value,
}));

function haptic(ms: number) {
  if (!props.hapticOnArm) return;
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* ignore */
  }
}

/* ---------------------------------------------------------------- scrolling */

function findScroller(): HTMLElement | null {
  if (props.scroller) return props.scroller;
  let node: HTMLElement | null = rootRef.value;
  while (node && node !== document.body && node !== document.documentElement) {
    const overflow = getComputedStyle(node).overflowY;
    if (/(auto|scroll|overlay)/.test(overflow)) return node;
    node = node.parentElement;
  }
  return null; // the window scrolls
}

function atEdge(): boolean {
  const el = scrollEl;
  if (!isBottom.value) {
    return (el ? el.scrollTop : window.scrollY) <= 0;
  }
  if (el) return el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
  return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
}

function lockOverscroll() {
  if (!props.lockOverscroll) return;
  const el = scrollEl ?? document.documentElement;
  previousOverscroll = el.style.overscrollBehaviorY;
  el.style.overscrollBehaviorY = 'contain';
}

function unlockOverscroll() {
  if (previousOverscroll === null) return;
  const el = scrollEl ?? document.documentElement;
  el.style.overscrollBehaviorY = previousOverscroll;
  previousOverscroll = null;
}

/* ------------------------------------------------------------------ movement */

/** Asymptotic damping: approaches maxPull instead of stopping dead. */
function damp(raw: number): number {
  if (raw <= 0) return 0;
  const max = Math.max(1, props.maxPull);
  return max * (1 - Math.exp((-raw * props.resistance) / max));
}

function animateTo(value: number, after?: () => void) {
  isAnimating.value = true;
  distance.value = value;
  if (animateTimer) clearTimeout(animateTimer);
  animateTimer = setTimeout(() => {
    animateTimer = null;
    isAnimating.value = false;
    after?.();
  }, props.snapDuration);
}

function setDistance(value: number) {
  if (distance.value === value) return;
  distance.value = value;
  emit('pull', { distance: value, progress: progress.value });

  const armed = value >= props.threshold;
  if (armed !== isArmed.value) {
    isArmed.value = armed;
    if (armed) {
      haptic(8);
      emit('armed');
    }
  }
}

/* ----------------------------------------------------------- refresh lifecycle */

function beginRefresh(controlled: boolean) {
  if (isRefreshing.value) return;
  isRefreshing.value = true;
  isArmed.value = false;
  refreshStartedAt = Date.now();
  settled = false;
  animateTo(restDistance.value);
  emit('update:refreshing', true);
  emit('start');

  if (props.timeout > 0) {
    timeoutTimer = setTimeout(() => {
      timeoutTimer = null;
      endRefresh();
    }, props.timeout);
  }
  // @refresh with several listeners arrives as an array; only a single handler runs.
  const handler = props.onRefresh;
  if (controlled || typeof handler !== 'function') return;

  const done = () => {
    if (settled) return;
    settled = true;
    endRefresh();
  };
  // A handler that declares `done` owns completion; otherwise await what it returns.
  const result = handler(done);
  if (handler.length > 0) return;
  Promise.resolve(result).then(done, done);
}

function endRefresh() {
  if (!isRefreshing.value || endTimer) return;
  const elapsed = Date.now() - refreshStartedAt;
  const wait = Math.max(0, props.minDuration - elapsed);
  endTimer = setTimeout(() => {
    endTimer = null;
    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      timeoutTimer = null;
    }
    isRefreshing.value = false;
    emit('update:refreshing', false);
    animateTo(0, () => emit('end'));
  }, wait);
}

function cancelPull() {
  isArmed.value = false;
  animateTo(0);
  emit('cancel');
}

/* -------------------------------------------------------------------- pointer */

function engage() {
  engaged = true;
  isPulling.value = true;
  isAnimating.value = false;
  previousUserSelect = document.body.style.userSelect;
  document.body.style.userSelect = 'none';
}

function beginGesture(x: number, y: number): boolean {
  if (props.disabled || isRefreshing.value || isAnimating.value) return false;
  scrollEl = findScroller();
  if (!atEdge()) return false;
  startX = x;
  startY = y;
  engaged = false;
  aborted = false;
  return true;
}

/** True once the pull owns the gesture and the browser should stand down. */
function moveGesture(x: number, y: number): boolean {
  if (aborted) return false;
  const dx = x - startX;
  const dy = y - startY;
  const raw = isBottom.value ? -dy : dy;

  if (!engaged) {
    // Only bail on a decisively horizontal drag. Comparing |dx| > |dy| alone
    // kills the gesture on the 1px of sideways jitter that starts most drags.
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > props.activationDistance) {
      aborted = true;
      return false;
    }
    if (raw < props.activationDistance) return false;
    if (!atEdge()) {
      aborted = true;
      return false;
    }
    engage();
  }

  setDistance(raw > 0 ? damp(raw) : 0);
  return true;
}

function endGesture() {
  const wasEngaged = engaged;
  const wasArmed = isArmed.value;
  releaseGesture();
  if (!wasEngaged) return;
  // Controlled mode without a handler: the parent owns when the refresh ends.
  if (wasArmed && !props.disabled) {
    beginRefresh(props.refreshing !== undefined && typeof props.onRefresh !== 'function');
  } else if (distance.value !== 0) {
    cancelPull();
  }
}

function releaseGesture() {
  document.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('pointerup', onPointerUp);
  document.removeEventListener('pointercancel', onPointerUp);
  document.removeEventListener('touchmove', onTouchMove);
  document.removeEventListener('touchend', onTouchEnd);
  document.removeEventListener('touchcancel', onTouchEnd);
  if (previousUserSelect !== null) {
    document.body.style.userSelect = previousUserSelect;
    previousUserSelect = null;
  }
  engaged = false;
  isPulling.value = false;
  pointerId = null;
}

/*
 * Touch input runs on touch events, not pointer events. A browser that decides
 * the drag is a scroll fires pointercancel and the pull dies mid-gesture;
 * touchmove keeps firing regardless, and preventDefault on it stops the browser
 * claiming the drag in the first place.
 */
function onTouchStart(e: TouchEvent) {
  if (e.touches.length !== 1) return;
  const touch = e.touches[0];
  if (!touch || !beginGesture(touch.clientX, touch.clientY)) return;
  document.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('touchend', onTouchEnd);
  document.addEventListener('touchcancel', onTouchEnd);
}

function onTouchMove(e: TouchEvent) {
  const touch = e.touches[0];
  if (!touch) return;
  if (moveGesture(touch.clientX, touch.clientY) && e.cancelable) e.preventDefault();
}

function onTouchEnd() {
  endGesture();
}

function onPointerDown(e: PointerEvent) {
  if (e.pointerType === 'touch') return; // handled by onTouchStart
  if (e.button !== undefined && e.button !== 0) return;
  if (!beginGesture(e.clientX, e.clientY)) return;

  pointerId = e.pointerId;
  document.addEventListener('pointermove', onPointerMove, { passive: false });
  document.addEventListener('pointerup', onPointerUp);
  document.addEventListener('pointercancel', onPointerUp);
}

function onPointerMove(e: PointerEvent) {
  if (pointerId !== null && e.pointerId !== pointerId) return;
  if (moveGesture(e.clientX, e.clientY) && e.cancelable) e.preventDefault();
}

function onPointerUp(e: PointerEvent) {
  if (pointerId !== null && e.pointerId !== pointerId) return;
  endGesture();
}

/* ---------------------------------------------------------------------- state */

watch(
  () => props.refreshing,
  (value, previous) => {
    if (value === previous) return;
    if (value) beginRefresh(true);
    else if (isRefreshing.value) endRefresh();
  },
);

const contentStyle = computed<Record<string, string>>(() => {
  if (props.mode === 'overlay' || distance.value === 0) {
    return isAnimating.value
      ? { transition: `transform ${props.snapDuration}ms ${easing}` }
      : {};
  }
  const shift = isBottom.value ? -distance.value : distance.value;
  const style: Record<string, string> = {
    transform: `translate3d(0, ${shift}px, 0)`,
    willChange: 'transform',
  };
  if (isAnimating.value) style.transition = `transform ${props.snapDuration}ms ${easing}`;
  return style;
});

const indicatorStyle = computed<Record<string, string>>(() => {
  // Ride the middle of the revealed band, so nothing needs clipping above the edge.
  const offset = distance.value / 2 - props.indicatorSize / 2;
  const shift = isBottom.value ? -offset : offset;
  const style: Record<string, string> = {
    position: 'absolute',
    left: '0px',
    right: '0px',
    height: `${props.indicatorSize}px`,
    [isBottom.value ? 'bottom' : 'top']: '0px',
    transform: `translate3d(0, ${shift}px, 0) scale(${0.6 + 0.4 * progress.value})`,
    opacity: String(isRefreshing.value ? 1 : Math.min(1, progress.value * 1.4)),
    pointerEvents: 'none',
  };
  if (isAnimating.value) {
    style.transition = `transform ${props.snapDuration}ms ${easing}, opacity ${props.snapDuration}ms ${easing}`;
  }
  return style;
});

const circumference = 2 * Math.PI * 9;
const dashOffset = computed(
  () => circumference * (1 - (isRefreshing.value ? 0.25 : 0.08 + progress.value * 0.67)),
);

onMounted(() => {
  // Claim overscroll up front: waiting until the pull engages is too late, the
  // browser may already own the gesture and stop honouring preventDefault.
  scrollEl = findScroller();
  lockOverscroll();
});

watch(
  () => props.scroller,
  () => {
    unlockOverscroll();
    scrollEl = findScroller();
    lockOverscroll();
  },
);

onUnmounted(() => {
  if (animateTimer) clearTimeout(animateTimer);
  if (timeoutTimer) clearTimeout(timeoutTimer);
  if (endTimer) clearTimeout(endTimer);
  releaseGesture();
  unlockOverscroll();
});

defineExpose({
  /** Trigger a refresh programmatically (runs `onRefresh` if provided). */
  refresh: () => beginRefresh(false),
  /** Finish a refresh started with a `done`-style or controlled handler. */
  done: endRefresh,
  isRefreshing: computed(() => isRefreshing.value),
});
</script>

<template>
  <div
    ref="rootRef"
    :class="['relative', containerClass]"
    :aria-busy="isRefreshing || undefined"
    @pointerdown="onPointerDown"
    @touchstart="onTouchStart"
  >
    <div :class="['flex items-center justify-center', indicatorClass]" :style="indicatorStyle">
      <slot name="indicator" v-bind="indicatorProps">
        <div class="flex items-center gap-2">
          <svg
            :width="spinnerSize"
            :height="spinnerSize"
            viewBox="0 0 24 24"
            :class="['text-gray-400', isRefreshing ? 'ptr-spin' : '', spinnerClass]"
            :style="isRefreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke="currentColor"
              stroke-opacity="0.2"
              stroke-width="2.5"
            />
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              :stroke-dasharray="circumference"
              :stroke-dashoffset="dashOffset"
              transform="rotate(-90 12 12)"
            />
          </svg>
          <span v-if="showLabel" class="text-sm text-gray-400">{{ statusText }}</span>
        </div>
      </slot>
    </div>

    <div :style="contentStyle">
      <slot :distance="distance" :progress="progress" :refreshing="isRefreshing" />
    </div>

    <span class="ptr-sr-only" role="status" aria-live="polite">
      {{ isRefreshing ? refreshingText : '' }}
    </span>
  </div>
</template>

<style scoped>
.ptr-spin {
  animation: ptr-rotate 800ms linear infinite;
}
@keyframes ptr-rotate {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ptr-spin {
    animation-duration: 2s;
  }
}
.ptr-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
