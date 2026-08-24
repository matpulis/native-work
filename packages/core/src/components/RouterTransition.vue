<script setup lang="ts">
import { watch } from 'vue';
import { useRoute } from 'vue-router';
import { useNativeTransition, type TransitionDirection } from '../composables/useNativeTransition';

export interface Props {
  duration?: number;
  background?: string;
}

const props = withDefaults(defineProps<Props>(), {
  duration: 400,
  background: '#030712',
});

const route = useRoute();
const { currentTransition, isTransitioning } = useNativeTransition();

watch(
  () => route.path,
  () => {
    isTransitioning.value = true;
    setTimeout(() => {
      isTransitioning.value = false;
    }, props.duration);
  },
);

function getEnterTransform(direction: TransitionDirection): Record<string, string> {
  switch (direction) {
    case 'right':
      return {
        transform: 'translate3d(100%, 0, 0)',
        zIndex: '20',
        boxShadow: '-8px 0 30px rgba(0,0,0,0.3)',
      };
    case 'left':
      return {
        transform: 'translate3d(-100%, 0, 0)',
        zIndex: '20',
        boxShadow: '8px 0 30px rgba(0,0,0,0.3)',
      };
    case 'up':
      return {
        transform: 'translate3d(0, -25%, 0) scale(0.98)',
        opacity: '0.5',
        zIndex: '10',
      };
    case 'down':
      return {
        transform: 'translate3d(0, 100%, 0)',
        zIndex: '20',
        boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
      };
    default:
      return {
        opacity: '0',
        transform: 'scale(0.98)',
        zIndex: '20',
      };
  }
}

function getLeaveTransform(direction: TransitionDirection): Record<string, string> {
  switch (direction) {
    case 'right':
      return {
        transform: 'translate3d(-25%, 0, 0) scale(0.98)',
        opacity: '0.5',
        zIndex: '10',
      };
    case 'left':
      return {
        transform: 'translate3d(25%, 0, 0) scale(0.98)',
        opacity: '0.5',
        zIndex: '10',
      };
    case 'up':
      return {
        transform: 'translate3d(0, 100%, 0)',
        zIndex: '20',
        boxShadow: '0 -8px 30px rgba(0,0,0,0.3)',
      };
    case 'down':
      return {
        transform: 'translate3d(0, -25%, 0) scale(0.98)',
        opacity: '0.5',
        zIndex: '10',
      };
    default:
      return {
        transform: 'scale(0.98)',
        opacity: '0',
        zIndex: '10',
      };
  }
}

function applyBaseStyles(el: HTMLElement) {
  el.style.position = 'absolute';
  el.style.top = '0';
  el.style.left = '0';
  el.style.width = '100%';
  el.style.height = '100%';
  el.style.background = props.background;
  el.style.willChange = 'transform, opacity';
}

function clearStyles(el: HTMLElement) {
  el.style.position = '';
  el.style.top = '';
  el.style.left = '';
  el.style.width = '';
  el.style.height = '';
  el.style.background = '';
  el.style.transition = '';
  el.style.transform = '';
  el.style.opacity = '';
  el.style.zIndex = '';
  el.style.willChange = '';
  el.style.boxShadow = '';
}

function onBeforeEnter(el: Element) {
  const htmlEl = el as HTMLElement;
  const transforms = getEnterTransform(currentTransition.value.direction);

  applyBaseStyles(htmlEl);
  Object.assign(htmlEl.style, transforms);
}

function onEnter(el: Element, done: () => void) {
  const htmlEl = el as HTMLElement;
  const duration = currentTransition.value.duration || props.duration;

  void htmlEl.offsetHeight;

  htmlEl.style.transition = `transform ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1), opacity ${duration}ms ease-out, box-shadow ${duration}ms ease-out`;
  htmlEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
  htmlEl.style.opacity = '1';
  htmlEl.style.boxShadow = 'none';

  setTimeout(done, duration);
}

function onAfterEnter(el: Element) {
  clearStyles(el as HTMLElement);
}

function onBeforeLeave(el: Element) {
  const htmlEl = el as HTMLElement;
  applyBaseStyles(htmlEl);
  htmlEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
  htmlEl.style.opacity = '1';
}

function onLeave(el: Element, done: () => void) {
  const htmlEl = el as HTMLElement;
  const duration = currentTransition.value.duration || props.duration;
  const transforms = getLeaveTransform(currentTransition.value.direction);

  htmlEl.style.transition = `transform ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1), opacity ${duration}ms ease-out, box-shadow ${duration}ms ease-out`;
  Object.assign(htmlEl.style, transforms);

  setTimeout(done, duration);
}

function onAfterLeave(el: Element) {
  clearStyles(el as HTMLElement);
}
</script>

<template>
  <router-view v-slot="{ Component }">
    <transition
      :css="false"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @after-enter="onAfterEnter"
      @before-leave="onBeforeLeave"
      @leave="onLeave"
      @after-leave="onAfterLeave"
    >
      <keep-alive>
        <component :is="Component" :key="route.path" />
      </keep-alive>
    </transition>
  </router-view>
</template>
