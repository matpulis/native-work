<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue';
import { AlertTriangle, CheckCircle2, Info, TriangleAlert } from 'lucide-vue-next';
import Dialog from './Dialog.vue';
import DialogActions from './DialogActions.vue';
import Text from './Text.vue';
import { useDialogConfig } from '../../composables/useDialogConfig';
import type { DialogSize, DialogTone } from '../../config/dialog';
import type { PortalTarget } from '../../composables/usePortal';

export interface Props {
  modelValue: boolean;
  title?: string;
  message?: string;
  tone?: DialogTone;
  size?: DialogSize;
  confirmLabel?: string;
  cancelLabel?: string;
  actions?: 'row' | 'stacked';
  /** Hide the cancel button to get a plain acknowledgement dialog. */
  showCancel?: boolean;
  /** Set false to drop the tone icon, or pass your own component. */
  icon?: Component | false;
  dismissible?: boolean;
  teleportTo?: PortalTarget;
  /**
   * Runs before closing. Return a promise and the confirm button shows a spinner
   * until it settles; reject to keep the dialog open.
   */
  onConfirm?: () => unknown;
}

const props = withDefaults(defineProps<Props>(), { tone: 'default', actions: 'row', showCancel: true });

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [];
  cancel: [];
}>();

const { config } = useDialogConfig();
const loading = ref(false);

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

watch(open, (value) => {
  if (!value) loading.value = false;
});

const toneIcons: Record<DialogTone, Component> = {
  default: Info,
  destructive: TriangleAlert,
  warning: AlertTriangle,
  success: CheckCircle2,
};

const icon = computed(() => (props.icon === false ? null : (props.icon ?? toneIcons[props.tone])));
const accent = computed(() => config.value.colors[props.tone]);

async function confirm() {
  if (!props.onConfirm) {
    emit('confirm');
    open.value = false;
    return;
  }
  loading.value = true;
  try {
    await props.onConfirm();
    emit('confirm');
    open.value = false;
  } catch {
    // Keeping it open lets the caller surface the failure in place.
  } finally {
    loading.value = false;
  }
}

function cancel() {
  emit('cancel');
  open.value = false;
}
</script>

<template>
  <Dialog
    v-model="open"
    :title="title"
    :size="size"
    :tone="tone"
    :dismissible="dismissible"
    :teleport-to="teleportTo"
    :role="tone === 'destructive' ? 'alertdialog' : 'dialog'"
    @dismiss="cancel"
  >
    <template v-if="icon" #title>
      <span class="flex flex-col items-center gap-2">
        <component :is="icon" :size="28" :style="{ color: accent }" />
        <span>{{ title }}</span>
      </span>
    </template>

    <Text v-if="message || $slots.default" variant="footnote" color="secondary" align="center">
      <slot>{{ message }}</slot>
    </Text>

    <template #footer>
      <DialogActions
        :tone="tone"
        :layout="actions"
        :confirm-label="confirmLabel"
        :cancel-label="cancelLabel"
        :show-cancel="showCancel"
        :loading="loading"
        @confirm="confirm"
        @cancel="cancel"
      />
    </template>
  </Dialog>
</template>
