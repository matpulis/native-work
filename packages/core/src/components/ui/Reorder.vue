<script setup lang="ts" generic="T">
import { computed, ref, useId, useSlots, onUnmounted } from 'vue';
import type { ReorderProps } from '../../composables/useReorder';

const props = withDefaults(defineProps<ReorderProps<T>>(), {
  disabled: false,
  handleOnly: false,
  pressDelay: 200,
  animationDuration: 250,
  itemClass: '',
  activeClass: '',
  placeholderClass: '',
  containerClass: '',
  axis: 'y',
  liftScale: 1.02,
  liftShadow: true,
  liftRotate: 0,
  liftOpacity: 1,
  hapticOnLift: true,
  hapticOnSwap: true,
  clampToBounds: true,
  autoScroll: true,
  scrollThreshold: 64,
  scrollSpeed: 14,
  scrollContainer: null,
  cancelOnEscape: true,
  keyboard: true,
  keyboardHint:
    'Press space or enter to pick up. Use the arrow keys to move, space to drop, escape to cancel.',
});

const emit = defineEmits<{
  'update:modelValue': [value: T[]];
  'reorder': [payload: { from: number; to: number; items: T[] }];
  'target-change': [payload: { from: number; to: number }];
  'start': [index: number];
  'cancel': [index: number];
  'end': [];
}>();

const slots = useSlots();
const hintId = useId();

const containerRef = ref<HTMLElement | null>(null);

const dragIndex = ref<number | null>(null);
const targetIndex = ref<number | null>(null);
const dragOffset = ref(0);
const isSettling = ref(false);
const isCommitting = ref(false);
const dragSource = ref<'pointer' | 'keyboard' | null>(null);
const announcement = ref('');

let itemSizes: number[] = [];
let itemStarts: number[] = [];
let activeStart = 0;
let activeSize = 0;
let activeSpan = 0;
// Movable range: the dragged item can never cross a disabled neighbour.
let lowerBound = 0;
let upperBound = 0;

let pressTimer: ReturnType<typeof setTimeout> | null = null;
let settleTimer: ReturnType<typeof setTimeout> | null = null;
let startX = 0;
let startY = 0;
let startClient = 0;
let lastClient = 0;
let pointerId: number | null = null;
let activePointerEl: HTMLElement | null = null;
let scrollEl: HTMLElement | null = null;
let scrollStart = 0;
let rafId: number | null = null;

const easing = 'cubic-bezier(0.32, 0.72, 0, 1)';

const isX = computed(() => props.axis === 'x');
const showPlaceholder = computed(
  () => dragIndex.value !== null && (!!props.placeholderClass || !!slots.placeholder),
);

function getItemKey(item: T, index: number): string | number {
  const k = props.itemKey;
  if (typeof k === 'function') return k(item, index);
  if (typeof k === 'string') {
    const v = (item as Record<string, unknown>)[k];
    if (typeof v === 'string' || typeof v === 'number') return v;
  }
  return index;
}

function isItemDisabled(index: number): boolean {
  if (props.disabledIndices?.includes(index)) return true;
  const item = props.modelValue[index];
  return item !== undefined && (props.disabledItem?.(item, index) ?? false);
}

function isDraggable(index: number): boolean {
  return !props.disabled && !isItemDisabled(index);
}

function labelFor(index: number): string {
  const item = props.modelValue[index];
  if (props.itemLabel && item !== undefined) return props.itemLabel(item, index);
  return `Item ${index + 1}`;
}

function announce(message: string) {
  announcement.value = message;
}

function isFromHandle(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el?.closest?.('[data-reorder-handle]');
}

function haptic(ms: number) {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* ignore */
  }
}

function measureItems() {
  if (!containerRef.value) return;
  const els = Array.from(
    containerRef.value.querySelectorAll<HTMLElement>('[data-reorder-item]'),
  );
  itemSizes = els.map((el) => (isX.value ? el.offsetWidth : el.offsetHeight));
  itemStarts = els.map((el) => (isX.value ? el.offsetLeft : el.offsetTop));
}

function computeBounds(index: number) {
  const n = props.modelValue.length;
  lowerBound = 0;
  upperBound = n - 1;
  for (let i = index - 1; i >= 0; i--) {
    if (isItemDisabled(i)) {
      lowerBound = i + 1;
      break;
    }
  }
  for (let i = index + 1; i < n; i++) {
    if (isItemDisabled(i)) {
      upperBound = i - 1;
      break;
    }
  }
}

function lockBody() {
  document.body.style.userSelect = 'none';
  document.body.style.touchAction = 'none';
  document.body.style.cursor = 'grabbing';
}

function unlockBody() {
  document.body.style.userSelect = '';
  document.body.style.touchAction = '';
  document.body.style.cursor = '';
}

/* ---------------------------------------------------------------- scrolling */

function findScrollParent(): HTMLElement | null {
  if (props.scrollContainer) return props.scrollContainer;
  let node = containerRef.value?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    const overflow = isX.value ? style.overflowX : style.overflowY;
    const overflows = isX.value
      ? node.scrollWidth > node.clientWidth
      : node.scrollHeight > node.clientHeight;
    if (/(auto|scroll|overlay)/.test(overflow) && overflows) return node;
    node = node.parentElement;
  }
  return null; // fall back to the window
}

function getScrollPos(): number {
  if (scrollEl) return isX.value ? scrollEl.scrollLeft : scrollEl.scrollTop;
  return isX.value ? window.scrollX : window.scrollY;
}

function setScrollPos(value: number) {
  if (scrollEl) {
    if (isX.value) scrollEl.scrollLeft = value;
    else scrollEl.scrollTop = value;
    return;
  }
  window.scrollTo(isX.value ? value : window.scrollX, isX.value ? window.scrollY : value);
}

function viewportRange(): [number, number] {
  if (scrollEl) {
    const rect = scrollEl.getBoundingClientRect();
    return isX.value ? [rect.left, rect.right] : [rect.top, rect.bottom];
  }
  return [0, isX.value ? window.innerWidth : window.innerHeight];
}

function autoScrollTick() {
  rafId = requestAnimationFrame(autoScrollTick);
  if (dragIndex.value === null || isSettling.value) return;

  const [vStart, vEnd] = viewportRange();
  const threshold = Math.max(1, props.scrollThreshold);
  const fromStart = lastClient - vStart;
  const fromEnd = vEnd - lastClient;

  let delta = 0;
  if (fromStart < threshold) {
    delta = -props.scrollSpeed * Math.min(1, (threshold - fromStart) / threshold);
  } else if (fromEnd < threshold) {
    delta = props.scrollSpeed * Math.min(1, (threshold - fromEnd) / threshold);
  }
  if (delta === 0) return;

  const before = getScrollPos();
  setScrollPos(before + delta);
  // Only re-sync if the container actually moved, so we stop at the extremes.
  if (getScrollPos() !== before) updateFromPointer();
}

function startAutoScroll() {
  if (!props.autoScroll || rafId !== null) return;
  rafId = requestAnimationFrame(autoScrollTick);
}

function stopAutoScroll() {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
}

/* ------------------------------------------------------------------ geometry */

function clampOffset(value: number): number {
  const min = (itemStarts[lowerBound] ?? activeStart) - activeStart;
  const max =
    (itemStarts[upperBound] ?? activeStart) +
    (itemSizes[upperBound] ?? activeSize) -
    (activeStart + activeSize);
  return Math.min(Math.max(value, min), max);
}

function computeTargetIndex(): number {
  const di = dragIndex.value;
  if (di === null) return 0;
  // Compare the dragged edges against each neighbour midpoint: the swap lands
  // once it overlaps a neighbour by half. Centre-to-centre needs a full slot of
  // travel, which clampToBounds makes unreachable for the first and last slot.
  const leading = activeStart + dragOffset.value;
  const trailing = leading + activeSize;
  let result = di;
  for (let i = 0; i < itemStarts.length; i++) {
    if (i === di || isItemDisabled(i)) continue;
    const itemCenter = (itemStarts[i] ?? 0) + (itemSizes[i] ?? 0) / 2;
    if (i < di && leading < itemCenter) {
      result = Math.min(result, i);
    } else if (i > di && trailing > itemCenter) {
      result = Math.max(result, i);
    }
  }
  return Math.min(Math.max(result, lowerBound), upperBound);
}

function computeFinalOffset(from: number, to: number): number {
  if (from === to) return 0;
  if (to > from) {
    return (itemStarts[to] ?? 0) + (itemSizes[to] ?? 0) - activeSize - (itemStarts[from] ?? 0);
  }
  return (itemStarts[to] ?? 0) - (itemStarts[from] ?? 0);
}

function translate(distance: number): string {
  return isX.value
    ? `translate3d(${distance}px, 0, 0)`
    : `translate3d(0, ${distance}px, 0)`;
}

function reordered(from: number, to: number): T[] {
  const next = [...props.modelValue];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}

function setTarget(next: number) {
  const di = dragIndex.value;
  if (di === null || targetIndex.value === next) return;
  targetIndex.value = next;
  if (props.hapticOnSwap) haptic(4);
  emit('target-change', { from: di, to: next });
}

/* ------------------------------------------------------------- drag lifecycle */

function startDrag(index: number, source: 'pointer' | 'keyboard') {
  measureItems();
  computeBounds(index);
  activeStart = itemStarts[index] ?? 0;
  activeSize = itemSizes[index] ?? 0;
  activeSpan = computeActiveSpan(index);
  dragIndex.value = index;
  targetIndex.value = index;
  dragOffset.value = 0;
  isSettling.value = false;
  dragSource.value = source;

  if (source === 'pointer') {
    lockBody();
    scrollEl = findScrollParent();
    scrollStart = getScrollPos();
    startAutoScroll();
  } else {
    announce(
      `Picked up ${labelFor(index)}. Position ${index + 1} of ${props.modelValue.length}. ${props.keyboardHint}`,
    );
  }

  document.addEventListener('keydown', onDocumentKeydown);
  if (props.hapticOnLift) haptic(8);
  emit('start', index);
}

// The space that actually closes when an item is lifted out: its own size plus
// the gap (margin or flex gap) separating it from its neighbour.
function computeActiveSpan(index: number): number {
  const size = itemSizes[index] ?? 0;
  const start = itemStarts[index] ?? 0;
  const nextStart = itemStarts[index + 1];
  if (nextStart !== undefined) return nextStart - start;
  const prevStart = itemStarts[index - 1];
  const prevSize = itemSizes[index - 1];
  if (prevStart !== undefined && prevSize !== undefined) {
    return start - prevStart - prevSize + size;
  }
  return size;
}

function updateFromPointer() {
  if (dragIndex.value === null) return;
  const raw = lastClient - startClient + (getScrollPos() - scrollStart);
  dragOffset.value = props.clampToBounds ? clampOffset(raw) : raw;
  setTarget(computeTargetIndex());
}

function commit(from: number, to: number) {
  if (from !== to) {
    const items = reordered(from, to);
    emit('update:modelValue', items);
    emit('reorder', { from, to, items });
  }
  emit('end');
  reset();
}

function settleTo(from: number, to: number) {
  stopAutoScroll();
  isSettling.value = true;
  dragOffset.value = computeFinalOffset(from, to);
  if (dragSource.value === 'keyboard') {
    announce(`${labelFor(from)} dropped at position ${to + 1} of ${props.modelValue.length}.`);
  }
  settleTimer = setTimeout(() => {
    settleTimer = null;
    commit(from, to);
  }, props.animationDuration);
}

async function finishDrag() {
  if (dragIndex.value === null || isSettling.value || isCommitting.value) return;
  const from = dragIndex.value;
  const to = targetIndex.value ?? from;

  if (from !== to && props.beforeReorder) {
    isCommitting.value = true;
    let allowed = false;
    try {
      allowed = (await props.beforeReorder({ from, to, items: reordered(from, to) })) !== false;
    } catch {
      allowed = false;
    }
    isCommitting.value = false;
    // The drag may have been reset while the guard was pending.
    if (dragIndex.value !== from) return;
    if (!allowed) {
      cancelDrag();
      return;
    }
  }

  settleTo(from, to);
}

function cancelDrag() {
  if (dragIndex.value === null || isSettling.value) return;
  const from = dragIndex.value;
  stopAutoScroll();
  cleanupListeners();
  setTarget(from);
  isSettling.value = true;
  dragOffset.value = 0;
  announce(`Reorder cancelled. ${labelFor(from)} returned to position ${from + 1}.`);
  settleTimer = setTimeout(() => {
    settleTimer = null;
    emit('cancel', from);
    emit('end');
    reset();
  }, props.animationDuration);
}

function releasePointer() {
  if (activePointerEl && pointerId !== null) {
    try {
      activePointerEl.releasePointerCapture?.(pointerId);
    } catch {
      /* ignore */
    }
  }
}

function reset() {
  stopAutoScroll();
  cleanupListeners();
  releasePointer();
  dragIndex.value = null;
  targetIndex.value = null;
  dragOffset.value = 0;
  isSettling.value = false;
  isCommitting.value = false;
  dragSource.value = null;
  pointerId = null;
  activePointerEl = null;
  scrollEl = null;
  unlockBody();
}

/* -------------------------------------------------------------------- pointer */

function onPointerDown(e: PointerEvent, index: number) {
  if (!isDraggable(index)) return;
  if (settleTimer || isCommitting.value || dragIndex.value !== null) return;
  if (e.button !== undefined && e.button !== 0) return;

  const fromHandle = isFromHandle(e.target);
  if (props.handleOnly && !fromHandle) return;

  startX = e.clientX;
  startY = e.clientY;
  startClient = isX.value ? e.clientX : e.clientY;
  lastClient = startClient;
  pointerId = e.pointerId;
  activePointerEl = e.currentTarget as HTMLElement;

  document.addEventListener('pointermove', onPointerMove, { passive: false });
  document.addEventListener('pointerup', onPointerUp);
  document.addEventListener('pointercancel', onPointerCancel);

  if (fromHandle || props.pressDelay <= 0) {
    e.preventDefault();
    capturePointer(activePointerEl, e.pointerId);
    startDrag(index, 'pointer');
  } else {
    pressTimer = setTimeout(() => {
      pressTimer = null;
      capturePointer(activePointerEl, pointerId);
      startDrag(index, 'pointer');
    }, props.pressDelay);
  }
}

// Capture can throw if the pointer is already gone, or was synthesised.
function capturePointer(el: HTMLElement | null, id: number | null) {
  if (!el || id === null) return;
  try {
    el.setPointerCapture?.(id);
  } catch {
    /* the drag still works through the document listeners */
  }
}

function abortPress() {
  if (pressTimer) clearTimeout(pressTimer);
  pressTimer = null;
  cleanupListeners();
  releasePointer();
  pointerId = null;
  activePointerEl = null;
}

function onPointerMove(e: PointerEvent) {
  if (pointerId !== null && e.pointerId !== pointerId) return;

  if (pressTimer) {
    const dx = Math.abs(e.clientX - startX);
    const dy = Math.abs(e.clientY - startY);
    if (dx > 6 || dy > 6) abortPress();
    return;
  }

  if (dragIndex.value === null || isSettling.value) return;
  e.preventDefault();
  lastClient = isX.value ? e.clientX : e.clientY;
  updateFromPointer();
}

function onPointerUp(e: PointerEvent) {
  if (pointerId !== null && e.pointerId !== pointerId) return;

  if (pressTimer) {
    abortPress();
    return;
  }
  if (dragIndex.value === null) {
    cleanupListeners();
    return;
  }
  cleanupListeners();
  void finishDrag();
}

function onPointerCancel(e: PointerEvent) {
  if (pointerId !== null && e.pointerId !== pointerId) return;
  if (pressTimer) {
    abortPress();
    return;
  }
  cancelDrag();
}

function cleanupListeners() {
  document.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('pointerup', onPointerUp);
  document.removeEventListener('pointercancel', onPointerCancel);
  document.removeEventListener('keydown', onDocumentKeydown);
}

/* ------------------------------------------------------------------- keyboard */

function moveTargetTo(next: number) {
  const di = dragIndex.value;
  if (di === null) return;
  const clamped = Math.min(Math.max(next, lowerBound), upperBound);
  if (clamped === targetIndex.value) return;
  setTarget(clamped);
  dragOffset.value = computeFinalOffset(di, clamped);
  announce(`${labelFor(di)} moved to position ${clamped + 1} of ${props.modelValue.length}.`);
}

function moveTarget(step: number) {
  const current = targetIndex.value ?? dragIndex.value ?? 0;
  let next = current + step;
  while (next >= lowerBound && next <= upperBound && isItemDisabled(next)) next += step;
  if (next < lowerBound || next > upperBound) return;
  moveTargetTo(next);
}

function onItemKeydown(e: KeyboardEvent, index: number) {
  if (!props.keyboard || dragIndex.value !== null || settleTimer) return;
  if (!isDraggable(index)) return;
  if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
    e.preventDefault();
    // Stop this same keypress from reaching the document listener we just added.
    e.stopPropagation();
    startDrag(index, 'keyboard');
  }
}

function onItemBlur(index: number) {
  if (dragSource.value === 'keyboard' && dragIndex.value === index) cancelDrag();
}

function onDocumentKeydown(e: KeyboardEvent) {
  if (dragIndex.value === null) return;

  if (e.key === 'Escape') {
    if (props.cancelOnEscape || dragSource.value === 'keyboard') {
      e.preventDefault();
      cancelDrag();
    }
    return;
  }
  if (dragSource.value !== 'keyboard' || isSettling.value) return;

  const backKey = isX.value ? 'ArrowLeft' : 'ArrowUp';
  const forwardKey = isX.value ? 'ArrowRight' : 'ArrowDown';

  if (e.key === backKey) {
    e.preventDefault();
    moveTarget(-1);
  } else if (e.key === forwardKey) {
    e.preventDefault();
    moveTarget(1);
  } else if (e.key === 'Home') {
    e.preventDefault();
    moveTargetTo(lowerBound);
  } else if (e.key === 'End') {
    e.preventDefault();
    moveTargetTo(upperBound);
  } else if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
    e.preventDefault();
    void finishDrag();
  } else if (e.key === 'Tab') {
    e.preventDefault();
    cancelDrag();
  }
}

/* --------------------------------------------------------------------- styles */

function isActive(index: number): boolean {
  return dragIndex.value === index;
}

function getItemStyle(index: number): Record<string, string> {
  // Block native scroll on items in long-press mode so iOS doesn't claim the
  // gesture for scrolling before the press timer fires. In handle-only mode,
  // only the handle gets touch-action: none, item bodies remain scrollable.
  const base: Record<string, string> = {};
  if (isDraggable(index) && !props.handleOnly) {
    base.touchAction = 'none';
    base.cursor = 'grab';
  }

  if (dragIndex.value === null) return base;
  const di = dragIndex.value;
  const ti = targetIndex.value ?? di;

  if (index === di) {
    const settling = isSettling.value;
    const scale = settling ? 1 : props.liftScale;
    const rotate = settling ? 0 : props.liftRotate;
    // A keyboard drag has no pointer to follow, so its moves are animated too.
    const animated = settling || dragSource.value === 'keyboard';
    const transition = animated
      ? `transform ${props.animationDuration}ms ${easing}, box-shadow ${props.animationDuration}ms ${easing}, opacity ${props.animationDuration}ms ${easing}`
      : `box-shadow 150ms ${easing}, opacity 150ms ${easing}`;
    const style: Record<string, string> = {
      ...base,
      transform: `${translate(dragOffset.value)} scale(${scale}) rotate(${rotate}deg)`,
      position: 'relative',
      zIndex: '50',
      transition,
      willChange: 'transform',
    };
    if (dragSource.value === 'pointer') style.pointerEvents = 'none';
    if (props.liftOpacity !== 1) style.opacity = settling ? '1' : String(props.liftOpacity);
    if (props.liftShadow) {
      style.boxShadow = settling
        ? '0 2px 8px rgba(0, 0, 0, 0.15)'
        : '0 12px 32px rgba(0, 0, 0, 0.35)';
    }
    return style;
  }

  let shift = 0;
  if (ti > di && index > di && index <= ti) {
    shift = -activeSpan;
  } else if (ti < di && index < di && index >= ti) {
    shift = activeSpan;
  }

  return {
    ...base,
    transform: translate(shift),
    transition: `transform ${props.animationDuration}ms ${easing}`,
    willChange: shift !== 0 ? 'transform' : 'auto',
  };
}

const placeholderStyle = computed<Record<string, string>>(() => {
  const di = dragIndex.value;
  if (di === null) return { display: 'none' } as Record<string, string>;
  const ti = targetIndex.value ?? di;
  const cross: Record<string, string> = isX.value
    ? { top: '0px', bottom: '0px', left: `${activeStart}px`, width: `${activeSize}px` }
    : { left: '0px', right: '0px', top: `${activeStart}px`, height: `${activeSize}px` };
  return {
    ...cross,
    position: 'absolute',
    transform: translate(computeFinalOffset(di, ti)),
    transition: `transform ${props.animationDuration}ms ${easing}`,
    pointerEvents: 'none',
    zIndex: '0',
  };
});

onUnmounted(() => {
  if (pressTimer) clearTimeout(pressTimer);
  if (settleTimer) clearTimeout(settleTimer);
  stopAutoScroll();
  cleanupListeners();
  unlockBody();
});

defineExpose({
  /** Pick an item up with the keyboard model, e.g. from an external button. */
  pickUp: (index: number) => {
    if (dragIndex.value === null && isDraggable(index)) startDrag(index, 'keyboard');
  },
  cancel: cancelDrag,
  isDragging: computed(() => dragIndex.value !== null),
});
</script>

<template>
  <div ref="containerRef" :class="['relative', containerClass]">
    <div
      v-if="showPlaceholder"
      :class="placeholderClass"
      :style="placeholderStyle"
      aria-hidden="true"
    >
      <slot
        name="placeholder"
        :index="dragIndex as number"
        :item="modelValue[dragIndex as number]"
      />
    </div>

    <div
      v-for="(item, index) in modelValue"
      :key="getItemKey(item, index)"
      data-reorder-item
      :class="[itemClass, isActive(index) ? activeClass : '']"
      :style="getItemStyle(index)"
      :tabindex="keyboard && isDraggable(index) ? 0 : undefined"
      :aria-roledescription="keyboard && isDraggable(index) ? 'Sortable item' : undefined"
      :aria-describedby="keyboard && isDraggable(index) ? hintId : undefined"
      :aria-disabled="isItemDisabled(index) || undefined"
      @pointerdown="onPointerDown($event, index)"
      @keydown="onItemKeydown($event, index)"
      @blur="onItemBlur(index)"
    >
      <slot
        :item="item"
        :index="index"
        :is-active="isActive(index)"
        :disabled="isItemDisabled(index)"
        :target-index="targetIndex"
      />
    </div>

    <span :id="hintId" class="reorder-sr-only">{{ keyboardHint }}</span>
    <span class="reorder-sr-only" role="status" aria-live="polite">{{ announcement }}</span>
  </div>
</template>

<style scoped>
:deep([data-reorder-handle]) {
  touch-action: none;
  cursor: grab;
}
:deep([data-reorder-handle]):active {
  cursor: grabbing;
}
.reorder-sr-only {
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
