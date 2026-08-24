<script setup lang="ts">
import { computed } from 'vue';
import Button from '../Button.vue';
import { useDialogConfig } from '../../composables/useDialogConfig';
import type { DialogTone } from '../../config/dialog';

/** The cancel/confirm pair shared by the pre-built dialogs. */
const props = withDefaults(
  defineProps<{
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: DialogTone;
    /** 'row' sits them side by side; 'stacked' is the iOS look for long labels. */
    layout?: 'row' | 'stacked';
    loading?: boolean;
    confirmDisabled?: boolean;
    showCancel?: boolean;
  }>(),
  { tone: 'default', layout: 'row', showCancel: true },
);

const emit = defineEmits<{ confirm: []; cancel: [] }>();

const { config } = useDialogConfig();

const confirmVariant = computed(() => (props.tone === 'destructive' ? 'destructive' : 'primary'));
// Tones other than destructive are expressed on the button surface, which Button
// does not model, so they are applied directly.
const confirmStyle = computed(() => {
  if (props.tone === 'warning') return { backgroundColor: config.value.colors.warning };
  if (props.tone === 'success') return { backgroundColor: config.value.colors.success };
  return undefined;
});
</script>

<template>
  <div :class="layout === 'row' ? 'flex gap-2' : 'flex flex-col-reverse gap-2'">
    <Button
      v-if="showCancel"
      variant="secondary"
      :full-width="true"
      :disabled="loading"
      @click="emit('cancel')"
    >
      {{ cancelLabel ?? config.labels.cancel }}
    </Button>
    <Button
      :variant="confirmVariant"
      :full-width="true"
      :loading="loading"
      :disabled="confirmDisabled"
      :style="confirmStyle"
      data-autofocus
      @click="emit('confirm')"
    >
      {{ confirmLabel ?? config.labels.confirm }}
    </Button>
  </div>
</template>
