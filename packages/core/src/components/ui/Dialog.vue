<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, useId, watch } from 'vue';
import Text from './Text.vue';
import { usePortalTarget, type PortalTarget } from '../../composables/usePortal';
import { useDialogConfig } from '../../composables/useDialogConfig';
import type { DialogSize, DialogTone } from '../../config/dialog';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface Props {
  modelValue: boolean;
  title?: string;
  description?: string;
  size?: DialogSize;
  tone?: DialogTone;
  /** Backdrop click closes it. */
  dismissible?: boolean;
  closeOnEscape?: boolean;
  lockScroll?: boolean;
  /** 'alertdialog' interrupts the screen reader, right for destructive confirms. */
  role?: 'dialog' | 'alertdialog';
  panelClass?: string;
  backdropClass?: string;
  zIndex?: number;
  teleportTo?: PortalTarget;
}

const props = withDefaults(defineProps<Props>(), { role: 'dialog' });

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  open: [];
  close: [];
  /** Fired when the backdrop or Escape dismissed it, before `close`. */
  dismiss: [];
}>();

const { config, tokensFor } = useDialogConfig();
const portalTarget = usePortalTarget(() => props.teleportTo);

const id = useId();
const panelRef = ref<HTMLElement | null>(null);
let restoreFocus: HTMLElement | null = null;
let previousOverflow = '';

const tokens = computed(() => tokensFor(props.size));
const dismissible = computed(() => props.dismissible ?? config.value.dismissible);
const closeOnEscape = computed(() => props.closeOnEscape ?? config.value.closeOnEscape);
const accent = computed(() => config.value.colors[props.tone ?? 'default']);

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

function dismiss() {
  emit('dismiss');
  open.value = false;
}

/* ------------------------------------------------------------------ focus */

function focusables(): HTMLElement[] {
  if (!panelRef.value) return [];
  return Array.from(panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement,
  );
}

function onKeydown(event: KeyboardEvent) {
  if (!props.modelValue) return;

  if (event.key === 'Escape' && closeOnEscape.value) {
    event.preventDefault();
    dismiss();
    return;
  }
  if (event.key !== 'Tab') return;

  // Focus stays inside while the dialog is up.
  const items = focusables();
  if (!items.length) {
    event.preventDefault();
    panelRef.value?.focus();
    return;
  }
  const first = items[0]!;
  const last = items[items.length - 1]!;
  const current = document.activeElement;

  if (event.shiftKey && (current === first || current === panelRef.value)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  }
}

function lockScroll() {
  if (!(props.lockScroll ?? config.value.lockScroll)) return;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
}

function unlockScroll() {
  if (!(props.lockScroll ?? config.value.lockScroll)) return;
  document.body.style.overflow = previousOverflow;
}

watch(
  () => props.modelValue,
  async (value) => {
    if (value) {
      restoreFocus = document.activeElement as HTMLElement | null;
      lockScroll();
      document.addEventListener('keydown', onKeydown);
      emit('open');
      await nextTick();
      // Honour an explicit autofocus, else the first control, else the panel.
      const marked = panelRef.value?.querySelector<HTMLElement>('[data-autofocus]');
      (marked ?? focusables()[0] ?? panelRef.value)?.focus();
    } else {
      document.removeEventListener('keydown', onKeydown);
      unlockScroll();
      restoreFocus?.focus?.();
      restoreFocus = null;
      emit('close');
    }
  },
);

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
  unlockScroll();
});

/* ------------------------------------------------------------------ style */

const rootStyle = computed(() => ({
  '--nw-dialog-duration': `${config.value.duration}ms`,
  '--nw-dialog-enter-scale': String(config.value.enterScale),
  zIndex: String(props.zIndex ?? config.value.zIndex),
}));

const backdropStyle = computed(() => {
  const style: Record<string, string> = { backgroundColor: config.value.colors.backdrop };
  if (config.value.backdropBlur > 0) {
    style.backdropFilter = `blur(${config.value.backdropBlur}px)`;
    style.WebkitBackdropFilter = `blur(${config.value.backdropBlur}px)`;
  }
  return style;
});

const panelStyle = computed(() => {
  const t = tokens.value;
  const full = (props.size ?? config.value.size) === 'full';
  return {
    width: full ? '100%' : `${t.width}px`,
    maxWidth: '100%',
    borderRadius: `${t.radius}px`,
    padding: `${t.padding}px`,
    backgroundColor: config.value.colors.panel,
    border: `1px solid ${config.value.colors.border}`,
    boxShadow: '0 30px 60px -20px rgba(0, 0, 0, 0.7)',
    '--nw-dialog-accent': accent.value,
  } as Record<string, string>;
});

defineExpose({ accent, close: () => (open.value = false), panel: panelRef });
</script>

<template>
  <Teleport :to="portalTarget">
    <Transition name="nw-dialog">
      <div
        v-if="modelValue"
        class="nw-dialog fixed inset-0 flex items-center justify-center p-5"
        :style="rootStyle"
      >
        <div
          class="nw-dialog__backdrop absolute inset-0"
          :class="backdropClass"
          :style="backdropStyle"
          @click="dismissible && dismiss()"
        />

        <div
          ref="panelRef"
          class="nw-dialog__panel relative flex flex-col outline-none"
          :class="panelClass"
          :style="[panelStyle, { gap: `${tokens.gap}px` }]"
          :role="role"
          aria-modal="true"
          :aria-labelledby="title || $slots.title ? `${id}-title` : undefined"
          :aria-describedby="description || $slots.description ? `${id}-description` : undefined"
          tabindex="-1"
        >
          <!-- Header is skipped entirely when neither prop nor slot is given,
               so a fully custom dialog is just the default slot. -->
          <div v-if="title || $slots.title || description || $slots.description" class="flex flex-col" :style="{ gap: '6px' }">
            <Text v-if="title || $slots.title" :id="`${id}-title`" variant="headline" as="h2" align="center">
              <slot name="title">{{ title }}</slot>
            </Text>
            <Text
              v-if="description || $slots.description"
              :id="`${id}-description`"
              variant="footnote"
              color="secondary"
              align="center"
            >
              <slot name="description">{{ description }}</slot>
            </Text>
          </div>

          <slot :close="() => (open = false)" :accent="accent" />

          <div v-if="$slots.footer" class="flex flex-col" :style="{ gap: `${tokens.gap}px` }">
            <slot name="footer" :close="() => (open = false)" :accent="accent" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nw-dialog-enter-active,
.nw-dialog-leave-active {
  transition: opacity var(--nw-dialog-duration) ease;
}
.nw-dialog-enter-active .nw-dialog__panel,
.nw-dialog-leave-active .nw-dialog__panel {
  transition:
    transform var(--nw-dialog-duration) cubic-bezier(0.32, 0.72, 0, 1),
    opacity var(--nw-dialog-duration) ease;
}
.nw-dialog-enter-from,
.nw-dialog-leave-to {
  opacity: 0;
}
/* Alerts settle down onto the screen rather than growing out of nothing. */
.nw-dialog-enter-from .nw-dialog__panel,
.nw-dialog-leave-to .nw-dialog__panel {
  transform: scale(var(--nw-dialog-enter-scale));
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .nw-dialog-enter-active,
  .nw-dialog-leave-active,
  .nw-dialog-enter-active .nw-dialog__panel,
  .nw-dialog-leave-active .nw-dialog__panel {
    transition-duration: 1ms;
  }
}
</style>
