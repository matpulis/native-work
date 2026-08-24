<script setup lang="ts">
import { provideDialogConfig, type DialogOverrides } from '../../composables/useDialogConfig';
import type { DialogSize } from '../../config/dialog';

const props = defineProps<{
  config?: DialogOverrides;
  size?: DialogSize;
}>();

provideDialogConfig(() => ({
  ...props.config,
  ...(props.size === undefined ? {} : { size: props.size }),
}));
</script>

<template>
  <slot />
</template>
