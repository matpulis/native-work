<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { BatteryFull, Hand, MousePointer2, Signal, Wifi } from 'lucide-vue-next';
import { DialogHost, providePortalTarget, RouterTransition } from '@nativework/core';
import { touchEmulationSupported, useTouchEmulation } from './dev/useTouchEmulation';

/*
 * Playground shell. On a phone the app fills the window; on anything roomier it
 * sits inside a device frame so the components are exercised at real handset
 * proportions.
 */

const screenRef = ref<HTMLElement | null>(null);

// Sheets and drawers teleport into the screen instead of the browser window, so
// they stay inside the frame. .device-screen carries a transform, which makes it
// the containing block for their position: fixed.
providePortalTarget(() => screenRef.value);

const framed = ref(false);
const clock = ref('');

const canEmulateTouch = touchEmulationSupported();
const touchMode = ref(true);
const emulating = computed(() => touchMode.value && framed.value && canEmulateTouch);
const { cursor } = useTouchEmulation(screenRef, emulating);

watch(touchMode, (value) => {
  try {
    localStorage.setItem('nativework:touch-mode', value ? '1' : '0');
  } catch {
    /* private browsing */
  }
});

let media: MediaQueryList | null = null;
let timer: ReturnType<typeof setInterval> | null = null;

function onMediaChange(event: MediaQueryListEvent | MediaQueryList) {
  framed.value = event.matches;
}

function tick() {
  clock.value = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());
}

onMounted(() => {
  media = window.matchMedia('(min-width: 760px) and (min-height: 620px)');
  onMediaChange(media);
  media.addEventListener('change', onMediaChange);
  tick();
  timer = setInterval(tick, 15000);
  try {
    const stored = localStorage.getItem('nativework:touch-mode');
    if (stored !== null) touchMode.value = stored === '1';
  } catch {
    /* private browsing */
  }
});

onUnmounted(() => {
  media?.removeEventListener('change', onMediaChange);
  if (timer) clearInterval(timer);
});

// Position is written straight to the element: a transition on the outer transform
// would ease toward every new coordinate, which reads as lag.
const cursorRef = ref<HTMLElement | null>(null);
watch(
  () => [cursor.x, cursor.y] as const,
  ([x, y]) => {
    if (cursorRef.value) cursorRef.value.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  },
  { flush: 'sync' },
);
</script>

<template>
  <div class="app-stage" :class="{ 'is-framed': framed, 'is-touch': emulating }">
    <div class="device">
      <template v-if="framed">
        <span class="device-button device-button--silent" aria-hidden="true" />
        <span class="device-button device-button--volume-up" aria-hidden="true" />
        <span class="device-button device-button--volume-down" aria-hidden="true" />
        <span class="device-button device-button--power" aria-hidden="true" />
      </template>

      <div ref="screenRef" class="device-screen">
        <div v-if="framed" class="status-bar" aria-hidden="true">
          <span class="status-bar__time">{{ clock }}</span>
          <span class="island" />
          <span class="status-bar__icons">
            <Signal :size="15" />
            <Wifi :size="15" />
            <BatteryFull :size="19" />
          </span>
        </div>

        <div class="app-viewport">
          <RouterTransition />
        </div>

        <span v-if="framed" class="home-indicator" aria-hidden="true" />
      </div>
    </div>

    <!-- Enables useDialog(); portals into the phone screen via the provided target. -->
    <DialogHost />

    <!-- Frame chrome, outside the phone -->
    <div v-if="framed" class="stage-controls">
      <button
        type="button"
        class="stage-toggle"
        :class="{ 'is-on': emulating }"
        :disabled="!canEmulateTouch"
        :title="
          canEmulateTouch
            ? 'Drive the app with synthetic touch events instead of mouse events'
            : 'This browser cannot construct TouchEvents'
        "
        @click="touchMode = !touchMode"
      >
        <component :is="emulating ? Hand : MousePointer2" :size="14" />
        {{ emulating ? 'Touch input' : 'Mouse input' }}
      </button>
    </div>

    <!-- Fingertip, drawn in place of the hidden cursor -->
    <span v-if="emulating && cursor.visible" ref="cursorRef" class="touch-cursor" aria-hidden="true">
      <span class="touch-cursor__dot" :class="{ 'is-pressed': cursor.pressed }" />
    </span>
  </div>
</template>

<style>
.app-stage {
  min-height: 100dvh;
  background: #030712;
  color: #f3f4f6;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  overscroll-behavior: none;
}

.device {
  position: relative;
  height: 100dvh;
}

.device-screen {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #030712;
  /* Containing block for the overlays teleported in here. */
  transform: translateZ(0);
}

.app-viewport {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

input,
textarea,
[contenteditable='true'] {
  -webkit-user-select: text;
  user-select: text;
}

/* Mobile-style scrolling: overlay scrollbars, no chaining, momentum where it exists. */
.app-stage,
.app-stage * {
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.app-stage ::-webkit-scrollbar,
.app-stage::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}
.device-screen [class*='overflow-y-auto'],
.device-screen [class*='overflow-x-auto'] {
  overscroll-behavior: contain;
}

/* ---------------------------------------------------------- framed preview */

.is-framed {
  display: grid;
  place-items: center;
  height: 100dvh;
  padding: 24px;
  background:
    radial-gradient(90% 70% at 50% -10%, rgb(59 130 246 / 0.12) 0%, transparent 60%),
    radial-gradient(120% 120% at 50% 100%, #0b1220 0%, #030712 60%);
}

.is-framed .device {
  width: var(--device-width, 393px);
  height: var(--device-height, 852px);
  max-height: calc(100dvh - 48px);
  padding: 11px;
  border-radius: 58px;
  background: linear-gradient(150deg, #52525b 0%, #18181b 28%, #27272a 55%, #09090b 100%);
  box-shadow:
    0 2px 3px rgb(255 255 255 / 0.18) inset,
    0 -2px 3px rgb(0 0 0 / 0.6) inset,
    0 50px 90px -30px rgb(0 0 0 / 0.85),
    0 0 0 1px rgb(0 0 0 / 0.6);
}

.is-framed .device-screen {
  border-radius: 47px;
  overflow: hidden;
  box-shadow: 0 0 0 2px #000;
}

.is-framed .app-viewport {
  /* Room for the home indicator. */
  padding-bottom: 16px;
}

/* Side buttons */
.device-button {
  position: absolute;
  width: 3px;
  border-radius: 2px;
  background: linear-gradient(180deg, #3f3f46, #18181b);
}
.device-button--silent {
  left: -3px;
  top: 112px;
  height: 30px;
}
.device-button--volume-up {
  left: -3px;
  top: 166px;
  height: 58px;
}
.device-button--volume-down {
  left: -3px;
  top: 236px;
  height: 58px;
}
.device-button--power {
  right: -3px;
  top: 196px;
  height: 92px;
}

/* Status bar */
.status-bar {
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 30px 0 34px;
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #fff;
}
.status-bar__icons {
  display: flex;
  align-items: center;
  gap: 5px;
}

.island {
  position: absolute;
  top: 9px;
  left: 50%;
  transform: translateX(-50%);
  width: 118px;
  height: 32px;
  border-radius: 9999px;
  background: #000;
}

.home-indicator {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  width: 138px;
  height: 5px;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.4);
  pointer-events: none;
}

/* ------------------------------------------------------------ touch input */

.stage-controls {
  position: fixed;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 20;
}

.stage-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 9999px;
  border: 1px solid rgb(255 255 255 / 0.1);
  background: rgb(17 24 39 / 0.85);
  backdrop-filter: blur(8px);
  color: #9ca3af;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: color 150ms ease, border-color 150ms ease, background-color 150ms ease;
}
.stage-toggle:hover:not(:disabled) {
  color: #e5e7eb;
}
.stage-toggle.is-on {
  color: #bfdbfe;
  border-color: rgb(59 130 246 / 0.45);
  background: rgb(30 58 138 / 0.35);
}
.stage-toggle:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* The real cursor is hidden while a fingertip stands in for it. */
.is-touch .device,
.is-touch .device * {
  cursor: none !important;
}

.touch-cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  width: 0;
  height: 0;
  pointer-events: none;
  will-change: transform;
}

.touch-cursor__dot {
  position: absolute;
  top: -15px;
  left: -15px;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.2);
  border: 1.5px solid rgb(255 255 255 / 0.55);
  box-shadow: 0 1px 8px rgb(0 0 0 / 0.35);
  /* Only the press reacts over time; the position never does. */
  transition: transform 110ms ease-out, background-color 110ms ease-out;
}
.touch-cursor__dot.is-pressed {
  transform: scale(0.76);
  background: rgb(255 255 255 / 0.34);
}
</style>
