<script setup lang="ts">
import { provideTypography, type TypographyOverrides } from '../../composables/useTypography';

const props = defineProps<{
  /** Any slice of the typography config. */
  config?: TypographyOverrides;
  /** Shorthand for config.scale, the Dynamic Type knob. */
  scale?: number;
}>();

// Renderless: merges onto whatever the parent provider (or the file config) has.
provideTypography(() => ({
  ...props.config,
  ...(props.scale === undefined ? {} : { scale: props.scale }),
}));
</script>

<template>
  <slot />
</template>
