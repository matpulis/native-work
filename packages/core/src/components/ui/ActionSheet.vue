<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { usePortalTarget, type PortalTarget } from '../../composables/usePortal';

export type SnapPoint = number | 'content';

export interface Props {
  modelValue: boolean;
  /** Overrides where the overlay teleports to. Defaults to the nearest portal target, then <body>. */
  teleportTo?: PortalTarget;
  mode?: 'full' | 'content';
  maxHeightClass?: string;
  closeThreshold?: number;
  velocityThreshold?: number;
  showOverlay?: boolean;
  dismissible?: boolean;
  snapPoints?: SnapPoint[];
  initialSnapPoint?: number;
  handleOnly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'full',
  maxHeightClass: 'max-h-[80%]',
  closeThreshold: 0.5,
  velocityThreshold: 0.5,
  showOverlay: true,
  dismissible: true,
  snapPoints: () => [],
  initialSnapPoint: 0,
  handleOnly: false,
});

const portalTarget = usePortalTarget(() => props.teleportTo);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'snap': [index: number];
}>();

const sheetRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);
const translateY = ref(0);
const isDragging = ref(false);
const isVisible = ref(false);
const isAnimating = ref(false);
const currentSnapIndex = ref(0);

let startY = 0;
let startTranslateY = 0;
let lastY = 0;
let lastTime = 0;
let velocity = 0;
let sheetHeight = 0;
let canDismiss = false;
let snapPositions: number[] = [];

const hasSnapPoints = computed(() => props.snapPoints.length > 0);

const sheetStyle = computed(() => {
  if (isDragging.value) {
    return {
      transform: `translateY(${translateY.value}px)`,
      transition: 'none',
    };
  }
  return {
    transform: `translateY(${translateY.value}px)`,
    transition: 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)',
  };
});

const backdropStyle = computed(() => {
  if (!isVisible.value || !props.showOverlay) {
    return { opacity: 0, pointerEvents: 'none' as const };
  }

  const maxTranslate = hasSnapPoints.value ? snapPositions[snapPositions.length - 1] || sheetHeight : sheetHeight;
  const progress = Math.max(0, 1 - translateY.value / maxTranslate);
  return {
    opacity: progress * 0.5,
    pointerEvents: 'auto' as const,
  };
});

function calculateSnapPositions() {
  if (!sheetRef.value) return;

  sheetHeight = sheetRef.value.offsetHeight;
  snapPositions = [];

  if (props.snapPoints.length === 0) {
    snapPositions = [0];
    return;
  }

  const viewportHeight = window.innerHeight;

  for (const point of props.snapPoints) {
    if (point === 'content') {
      // Content height - sheet starts at its natural position
      snapPositions.push(0);
    } else if (typeof point === 'number') {
      // Percentage of viewport - calculate offset from full open
      const targetHeight = (point / 100) * viewportHeight;
      const offset = Math.max(0, sheetHeight - targetHeight);
      snapPositions.push(offset);
    }
  }

  // Sort from smallest (most open) to largest (most closed)
  snapPositions.sort((a, b) => a - b);
}

function getClosestSnapPoint(currentTranslate: number, swipeVelocity: number): number {
  if (!hasSnapPoints.value || snapPositions.length === 0) return 0;

  // If velocity is high, snap in the direction of movement
  if (Math.abs(swipeVelocity) > props.velocityThreshold) {
    const direction = swipeVelocity > 0 ? 1 : -1; // positive = down, negative = up

    if (direction > 0) {
      // Swiping down - go to next larger snap point or close
      const nextIndex = snapPositions.findIndex(pos => pos > currentTranslate + 10);
      if (nextIndex === -1) {
        return props.dismissible ? -1 : (snapPositions[snapPositions.length - 1] ?? 0);
      }
      currentSnapIndex.value = nextIndex;
      return snapPositions[nextIndex] ?? 0;
    } else {
      // Swiping up - go to next smaller snap point
      const prevIndex = [...snapPositions].reverse().findIndex(pos => pos < currentTranslate - 10);
      if (prevIndex === -1) {
        currentSnapIndex.value = 0;
        return snapPositions[0] ?? 0;
      }
      const actualIndex = snapPositions.length - 1 - prevIndex;
      currentSnapIndex.value = actualIndex;
      return snapPositions[actualIndex] ?? 0;
    }
  }

  // Find closest snap point
  let closestIndex = 0;
  let closestDistance = Math.abs((snapPositions[0] ?? 0) - currentTranslate);

  for (let i = 1; i < snapPositions.length; i++) {
    const distance = Math.abs((snapPositions[i] ?? 0) - currentTranslate);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = i;
    }
  }

  // Check if we should dismiss (if past last snap point threshold)
  if (props.dismissible) {
    const lastSnapPos = snapPositions[snapPositions.length - 1] ?? 0;
    const dismissThreshold = lastSnapPos + (sheetHeight - lastSnapPos) * props.closeThreshold;
    if (currentTranslate > dismissThreshold) {
      return -1; // Signal to close
    }
  }

  currentSnapIndex.value = closestIndex;
  return snapPositions[closestIndex] ?? 0;
}

function snapTo(index: number) {
  if (index < 0 || index >= snapPositions.length) return;

  currentSnapIndex.value = index;
  translateY.value = snapPositions[index] ?? 0;
  emit('snap', index);
}

function lockBodyScroll() {
  document.body.style.overflow = 'hidden';
  document.body.style.touchAction = 'none';
}

function unlockBodyScroll() {
  document.body.style.overflow = '';
  document.body.style.touchAction = '';
}

function open() {
  isVisible.value = true;
  isAnimating.value = true;
  lockBodyScroll();

  requestAnimationFrame(() => {
    calculateSnapPositions();

    if (hasSnapPoints.value && props.initialSnapPoint < snapPositions.length) {
      currentSnapIndex.value = props.initialSnapPoint;
      translateY.value = snapPositions[props.initialSnapPoint] ?? 0;
    } else {
      translateY.value = 0;
    }

    setTimeout(() => {
      isAnimating.value = false;
    }, 300);
  });
}

function close(force = false) {
  if (!props.dismissible && !force) {
    // Snap back to last position
    translateY.value = hasSnapPoints.value ? (snapPositions[currentSnapIndex.value] ?? 0) : 0;
    return;
  }

  isAnimating.value = true;
  translateY.value = sheetHeight || 500;

  setTimeout(() => {
    isVisible.value = false;
    isAnimating.value = false;
    unlockBodyScroll();
    emit('update:modelValue', false);
  }, 300);
}

function isContentScrolledToTop(): boolean {
  if (!contentRef.value) return true;
  return contentRef.value.scrollTop <= 0;
}

function onTouchStart(e: TouchEvent) {
  if (isAnimating.value) return;

  canDismiss = isContentScrolledToTop();

  const touch = e.touches[0];
  if (!touch) return;
  startY = touch.clientY;
  startTranslateY = translateY.value;
  lastY = touch.clientY;
  lastTime = Date.now();
  velocity = 0;
  isDragging.value = true;

  calculateSnapPositions();
}

function onTouchMove(e: TouchEvent) {
  if (!isDragging.value) return;

  const touch = e.touches[0];
  if (!touch) return;

  const deltaY = touch.clientY - startY;

  // Only allow dragging down if content is scrolled to top
  if (!canDismiss && deltaY > 0) {
    if (isContentScrolledToTop()) {
      canDismiss = true;
      startY = touch.clientY;
    } else {
      return;
    }
  }

  // Calculate max drag based on dismissible and snap points
  let maxTranslate = sheetHeight;
  if (!props.dismissible && hasSnapPoints.value) {
    maxTranslate = snapPositions[snapPositions.length - 1] ?? sheetHeight;
  }

  const newTranslateY = Math.max(0, Math.min(maxTranslate, startTranslateY + deltaY));

  const now = Date.now();
  const dt = now - lastTime;
  if (dt > 0) {
    velocity = (touch.clientY - lastY) / dt;
  }
  lastY = touch.clientY;
  lastTime = now;

  translateY.value = newTranslateY;
}

function onTouchEnd() {
  if (!isDragging.value) return;
  isDragging.value = false;

  if (hasSnapPoints.value) {
    const targetSnap = getClosestSnapPoint(translateY.value, velocity);
    if (targetSnap === -1) {
      close();
    } else {
      translateY.value = targetSnap;
      emit('snap', currentSnapIndex.value);
    }
    return;
  }

  const progress = translateY.value / sheetHeight;

  if (props.dismissible && velocity > props.velocityThreshold) {
    close();
    return;
  }

  if (props.dismissible && progress > props.closeThreshold) {
    close();
    return;
  }

  translateY.value = 0;
}

function onMouseDown(e: MouseEvent) {
  if (isAnimating.value) return;

  startY = e.clientY;
  startTranslateY = translateY.value;
  lastY = e.clientY;
  lastTime = Date.now();
  velocity = 0;
  isDragging.value = true;

  calculateSnapPositions();

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
}

function onMouseMove(e: MouseEvent) {
  if (!isDragging.value) return;

  const deltaY = e.clientY - startY;

  let maxTranslate = sheetHeight;
  if (!props.dismissible && hasSnapPoints.value) {
    maxTranslate = snapPositions[snapPositions.length - 1] ?? sheetHeight;
  }

  const newTranslateY = Math.max(0, Math.min(maxTranslate, startTranslateY + deltaY));

  const now = Date.now();
  const dt = now - lastTime;
  if (dt > 0) {
    velocity = (e.clientY - lastY) / dt;
  }
  lastY = e.clientY;
  lastTime = now;

  translateY.value = newTranslateY;
}

function onMouseUp() {
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);

  if (!isDragging.value) return;
  isDragging.value = false;

  if (hasSnapPoints.value) {
    const targetSnap = getClosestSnapPoint(translateY.value, velocity);
    if (targetSnap === -1) {
      close();
    } else {
      translateY.value = targetSnap;
      emit('snap', currentSnapIndex.value);
    }
    return;
  }

  const progress = translateY.value / sheetHeight;

  if (props.dismissible && velocity > props.velocityThreshold) {
    close();
    return;
  }

  if (props.dismissible && progress > props.closeThreshold) {
    close();
    return;
  }

  translateY.value = 0;
}

function onBackdropClick() {
  if (props.dismissible) {
    close();
  }
}

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    translateY.value = 1000;
    open();
  } else if (isVisible.value) {
    // Force close when v-model is set to false programmatically
    close(true);
  }
});

onMounted(() => {
  if (props.modelValue) {
    translateY.value = 1000;
    open();
  }
});

onUnmounted(() => {
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);
  unlockBodyScroll();
});

defineExpose({
  snapTo,
  close,
});
</script>

<template>
  <Teleport :to="portalTarget">
    <div v-if="isVisible" class="fixed inset-0 z-50">
      <!-- Backdrop -->
      <div
        v-if="showOverlay"
        class="absolute inset-0 bg-black transition-opacity duration-300"
        :style="backdropStyle"
        @click="onBackdropClick"
      />

      <!-- Sheet -->
      <div
        ref="sheetRef"
        class="absolute bottom-0 left-0 right-0 bg-gray-900 rounded-t-2xl overflow-hidden"
        :class="[mode === 'full' ? maxHeightClass : '', mode === 'full' ? 'h-[80%]' : '']"
        :style="sheetStyle"
        @touchstart.passive="!handleOnly && onTouchStart($event)"
        @touchmove.passive="!handleOnly && onTouchMove($event)"
        @touchend="!handleOnly && onTouchEnd()"
      >
        <!-- Handle -->
        <div
          class="sticky top-0 z-10 flex justify-center py-3 bg-gray-900 cursor-grab active:cursor-grabbing"
          @mousedown="onMouseDown"
          @touchstart.stop.passive="onTouchStart"
          @touchmove.stop.passive="onTouchMove"
          @touchend.stop="onTouchEnd"
        >
          <div class="w-10 h-1 bg-gray-600 rounded-full" />
        </div>

        <!-- Content -->
        <div
          ref="contentRef"
          class="overflow-y-auto overscroll-contain"
          :class="mode === 'full' ? 'h-[calc(100%-28px)]' : ''"
        >
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
