<script setup lang="ts">
import { provideFormConfig, type FormsOverrides } from '../../../composables/useFormConfig';
import type { ControlSize, ControlVariant } from '../../../config/forms';

const props = defineProps<{
  config?: FormsOverrides;
  /** Shorthands for the two knobs that get changed most. */
  size?: ControlSize;
  variant?: ControlVariant;
}>();

provideFormConfig(() => ({
  ...props.config,
  ...(props.size === undefined ? {} : { size: props.size }),
  ...(props.variant === undefined ? {} : { variant: props.variant }),
}));
</script>

<template>
  <slot />
</template>
