<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { usePortalTarget, type PortalTarget } from '../../composables/usePortal';

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom';

export interface Props {
  modelValue: boolean;
  /** Overrides where the overlay teleports to. Defaults to the nearest portal target, then <body>. */
  teleportTo?: PortalTarget;
  side?: DrawerSide;
  size?: string;
  closeThreshold?: number;
  velocityThreshold?: number;
  showOverlay?: boolean;
  overlayOpacity?: number;
  dismissible?: boolean;
  closeOnEscape?: boolean;
  enableEdgeSwipe?: boolean;
  edgeSwipeWidth?: number;
  enableDragToClose?: boolean;
  lockScroll?: boolean;
  rounded?: boolean;
  panelClass?: string;
  overlayClass?: string;
  zIndex?: number;
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  side: 'left',
  size: '85%',
  closeThreshold: 0.4,
  velocityThreshold: 0.5,
  showOverlay: true,
  overlayOpacity: 0.5,
  dismissible: true,
  closeOnEscape: true,
  enableEdgeSwipe: false,
  edgeSwipeWidth: 24,
  enableDragToClose: true,
  lockScroll: true,
  rounded: true,
  panelClass: '',
  overlayClass: '',
  zIndex: 50,
  duration: 300,
});

const portalTarget = usePortalTarget(() => props.teleportTo);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'open': [];
  'close': [];
}>();

const panelRef = ref<HTMLElement | null>(null);
const isVisible = ref(false);
const isOpen = ref(false);
const isDragging = ref(false);
const isAnimating = ref(false);
const dragOffset = ref(0);

let startX = 0;
let startY = 0;
let lastPos = 0;
let lastTime = 0;
let velocity = 0;
let panelSize = 0;
let edgeOpening = false;

const isHorizontal = computed(() => props.side === 'left' || props.side === 'right');
const closedSign = computed(() => (props.side === 'left' || props.side === 'top' ? -1 : 1));

const sizeStyle = computed(() => {
  const isPercent = /%$/.test(props.size);
  const value = isPercent ? `min(${props.size}, 100%)` : props.size;
  return isHorizontal.value
    ? { width: value, maxWidth: '100%', height: '100%' }
    : { height: value, maxHeight: '100%', width: '100%' };
});

const positionClass = computed(() => {
  switch (props.side) {
    case 'left':
      return 'top-0 left-0 bottom-0';
    case 'right':
      return 'top-0 right-0 bottom-0';
    case 'top':
      return 'top-0 left-0 right-0';
    case 'bottom':
      return 'bottom-0 left-0 right-0';
  }
  return '';
});

const roundedClass = computed(() => {
  if (!props.rounded) return '';
  switch (props.side) {
    case 'left':
      return 'rounded-r-2xl';
    case 'right':
      return 'rounded-l-2xl';
    case 'top':
      return 'rounded-b-2xl';
    case 'bottom':
      return 'rounded-t-2xl';
  }
  return '';
});

const handleClass = computed(() => {
  const base = 'absolute flex items-center justify-center';
  switch (props.side) {
    case 'left':
      return `${base} top-0 right-0 bottom-0 w-3 cursor-ew-resize`;
    case 'right':
      return `${base} top-0 left-0 bottom-0 w-3 cursor-ew-resize`;
    case 'top':
      return `${base} bottom-0 left-0 right-0 h-3 cursor-ns-resize`;
    case 'bottom':
      return `${base} top-0 left-0 right-0 h-3 cursor-ns-resize`;
  }
  return base;
});

const handleBarClass = computed(() => {
  switch (props.side) {
    case 'left':
    case 'right':
      return 'w-1 h-10 bg-gray-600 rounded-full';
    case 'top':
    case 'bottom':
      return 'w-10 h-1 bg-gray-600 rounded-full';
  }
  return '';
});

const panelStyle = computed(() => {
  // Position is composed of: a percentage for open/close state, plus a pixel
  // offset for live drag. Using calc() lets CSS interpolate both ends smoothly,
  // even before the panel has been measured.
  const basePct = isOpen.value ? 0 : closedSign.value * 100;
  const dragPx = dragOffset.value * closedSign.value;
  const axis = isHorizontal.value
    ? `translate3d(calc(${basePct}% + ${dragPx}px), 0, 0)`
    : `translate3d(0, calc(${basePct}% + ${dragPx}px), 0)`;

  return {
    ...sizeStyle.value,
    transform: axis,
    transition: isDragging.value
      ? 'none'
      : `transform ${props.duration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
    zIndex: props.zIndex + 1,
  };
});

const overlayStyle = computed(() => {
  if (!props.showOverlay) {
    return { opacity: 0, pointerEvents: 'none' as const, zIndex: props.zIndex };
  }
  // While dragging, fade with finger; otherwise fade with open state.
  let opacity = 0;
  if (isDragging.value && panelSize > 0) {
    opacity = Math.max(0, 1 - dragOffset.value / panelSize) * props.overlayOpacity;
  } else {
    opacity = isOpen.value ? props.overlayOpacity : 0;
  }
  return {
    opacity,
    pointerEvents: isOpen.value || isDragging.value ? ('auto' as const) : ('none' as const),
    transition: isDragging.value ? 'none' : `opacity ${props.duration}ms`,
    zIndex: props.zIndex,
  };
});

function estimatePanelSize(): number {
  const viewport = isHorizontal.value ? window.innerWidth : window.innerHeight;
  const size = props.size;
  if (/%$/.test(size)) {
    return Math.min((viewport * parseFloat(size)) / 100, viewport);
  }
  if (/px$/.test(size)) {
    return Math.min(parseFloat(size), viewport);
  }
  return viewport;
}

function measurePanel() {
  if (panelRef.value) {
    panelSize = isHorizontal.value
      ? panelRef.value.offsetWidth
      : panelRef.value.offsetHeight;
  } else {
    panelSize = estimatePanelSize();
  }
}

function lockBodyScroll() {
  if (!props.lockScroll) return;
  document.body.style.overflow = 'hidden';
  document.body.style.touchAction = 'none';
}

function unlockBodyScroll() {
  document.body.style.overflow = '';
  document.body.style.touchAction = '';
}

function open() {
  if (isVisible.value && isOpen.value) return;
  isVisible.value = true;
  isOpen.value = false;
  dragOffset.value = 0;
  isAnimating.value = true;
  lockBodyScroll();

  // Mount at the closed transform, let the browser paint that frame, then
  // flip to the open transform on the next frame so CSS animates the move.
  requestAnimationFrame(() => {
    measurePanel();
    requestAnimationFrame(() => {
      isOpen.value = true;
    });
  });

  setTimeout(() => {
    isAnimating.value = false;
    emit('open');
  }, props.duration);
}

function close(force = false) {
  if (!isVisible.value) return;
  if (!props.dismissible && !force) {
    dragOffset.value = 0;
    return;
  }
  isAnimating.value = true;
  isOpen.value = false;
  dragOffset.value = 0;
  setTimeout(() => {
    isVisible.value = false;
    isAnimating.value = false;
    unlockBodyScroll();
    emit('update:modelValue', false);
    emit('close');
  }, props.duration);
}

function getPointerPos(e: TouchEvent | MouseEvent): { x: number; y: number } | null {
  if ('touches' in e) {
    const touch = e.touches[0];
    if (!touch) return null;
    return { x: touch.clientX, y: touch.clientY };
  }
  return { x: e.clientX, y: e.clientY };
}

function startDrag(e: TouchEvent | MouseEvent, fromEdge = false) {
  if (isAnimating.value) return;
  if (!props.enableDragToClose && !fromEdge) return;

  const pos = getPointerPos(e);
  if (!pos) return;

  edgeOpening = fromEdge;

  if (fromEdge) {
    isVisible.value = true;
    isOpen.value = true; // pin base to 0% so dragOffset alone controls position
    isAnimating.value = false;
    measurePanel();
    dragOffset.value = panelSize;
    lockBodyScroll();
  } else {
    measurePanel();
  }

  startX = pos.x;
  startY = pos.y;
  lastPos = isHorizontal.value ? pos.x : pos.y;
  lastTime = Date.now();
  velocity = 0;
  isDragging.value = true;

  if (e instanceof MouseEvent) {
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }
}

function moveDrag(e: TouchEvent | MouseEvent) {
  if (!isDragging.value) return;
  const pos = getPointerPos(e);
  if (!pos) return;

  const deltaX = pos.x - startX;
  const deltaY = pos.y - startY;
  const delta = isHorizontal.value ? deltaX : deltaY;

  // delta in closing direction (toward offscreen) is positive on the closed side
  let closeDelta = delta * closedSign.value;

  if (edgeOpening) {
    // Opening: dragOffset starts at panelSize, decreases toward 0 as user drags inward
    // inward direction is opposite of closedSign
    const inward = -delta * closedSign.value;
    dragOffset.value = Math.max(0, Math.min(panelSize, panelSize - inward));
  } else {
    // Closing: only allow movement in closing direction
    dragOffset.value = Math.max(0, Math.min(panelSize, closeDelta));
  }

  const now = Date.now();
  const currentPos = isHorizontal.value ? pos.x : pos.y;
  const dt = now - lastTime;
  if (dt > 0) {
    velocity = (currentPos - lastPos) / dt;
  }
  lastPos = currentPos;
  lastTime = now;
}

function endDrag() {
  if (!isDragging.value) return;
  isDragging.value = false;

  const closingVelocity = velocity * closedSign.value;
  const progress = panelSize > 0 ? dragOffset.value / panelSize : 0;

  if (edgeOpening) {
    edgeOpening = false;
    const openingVelocity = -closingVelocity;
    if (openingVelocity > props.velocityThreshold || progress < 1 - props.closeThreshold) {
      // Snap open: keep isOpen=true, animate dragOffset to 0
      dragOffset.value = 0;
      isAnimating.value = true;
      setTimeout(() => {
        isAnimating.value = false;
        emit('update:modelValue', true);
        emit('open');
      }, props.duration);
    } else {
      // Cancel: slide offscreen and unmount without emitting v-model change
      isAnimating.value = true;
      isOpen.value = false;
      dragOffset.value = 0;
      setTimeout(() => {
        isVisible.value = false;
        isAnimating.value = false;
        unlockBodyScroll();
      }, props.duration);
    }
    return;
  }

  if (props.dismissible && closingVelocity > props.velocityThreshold) {
    close();
    return;
  }
  if (props.dismissible && progress > props.closeThreshold) {
    close();
    return;
  }
  dragOffset.value = 0;
}

function onTouchStart(e: TouchEvent) {
  startDrag(e, false);
}
function onTouchMove(e: TouchEvent) {
  moveDrag(e);
}
function onTouchEnd() {
  endDrag();
}
function onMouseDown(e: MouseEvent) {
  startDrag(e, false);
}
function onMouseMove(e: MouseEvent) {
  moveDrag(e);
}
function onMouseUp() {
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);
  endDrag();
}

function onEdgeTouchStart(e: TouchEvent) {
  if (isVisible.value) return;
  startDrag(e, true);
}
function onEdgeTouchMove(e: TouchEvent) {
  if (!edgeOpening) return;
  moveDrag(e);
}
function onEdgeTouchEnd() {
  if (!edgeOpening) return;
  endDrag();
}

function onOverlayClick() {
  if (props.dismissible) close();
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.closeOnEscape && props.dismissible && isVisible.value) {
    close();
  }
}

const edgeStyle = computed(() => {
  const base: Record<string, string> = {
    position: 'fixed',
    zIndex: String(props.zIndex - 1),
    touchAction: 'none',
  };
  switch (props.side) {
    case 'left':
      return { ...base, top: '0', left: '0', bottom: '0', width: `${props.edgeSwipeWidth}px` };
    case 'right':
      return { ...base, top: '0', right: '0', bottom: '0', width: `${props.edgeSwipeWidth}px` };
    case 'top':
      return { ...base, top: '0', left: '0', right: '0', height: `${props.edgeSwipeWidth}px` };
    case 'bottom':
      return { ...base, bottom: '0', left: '0', right: '0', height: `${props.edgeSwipeWidth}px` };
  }
  return base;
});

watch(
  () => props.modelValue,
  (val) => {
    if (val) open();
    else if (isVisible.value) close(true);
  },
);

onMounted(() => {
  if (props.modelValue) open();
  document.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);
  unlockBodyScroll();
});

defineExpose({ open, close });
</script>

<template>
  <Teleport :to="portalTarget">
    <!-- Edge swipe zone (always mounted when enabled, even when closed) -->
    <div
      v-if="enableEdgeSwipe && !isVisible"
      :style="edgeStyle"
      @touchstart.passive="onEdgeTouchStart"
      @touchmove.passive="onEdgeTouchMove"
      @touchend="onEdgeTouchEnd"
    />

    <div v-if="isVisible" class="fixed inset-0" :style="{ zIndex }">
      <!-- Overlay -->
      <div
        v-if="showOverlay"
        class="absolute inset-0 bg-black"
        :class="overlayClass"
        :style="overlayStyle"
        @click="onOverlayClick"
      />

      <!-- Panel -->
      <div
        ref="panelRef"
        class="absolute bg-gray-900 shadow-2xl flex flex-col overflow-hidden"
        :class="[positionClass, roundedClass, panelClass]"
        :style="panelStyle"
        @touchstart.passive="onTouchStart"
        @touchmove.passive="onTouchMove"
        @touchend="onTouchEnd"
      >
        <slot />

        <!-- Drag handle (visible affordance + mouse drag target) -->
        <div
          v-if="enableDragToClose"
          :class="handleClass"
          @mousedown.stop="onMouseDown"
        >
          <div :class="handleBarClass" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
