<script setup lang="ts">
import { computed } from 'vue';
import { useTypography, type HeadingProps } from '../../composables/useTypography';

const props = withDefaults(defineProps<HeadingProps>(), { level: 1 });

const { config, resolve } = useTypography();

// The level picks the variant and the element, so headings stay semantic by default.
const resolved = computed(() =>
  resolve({
    ...props,
    variant: props.variant ?? config.value.headings[props.level],
    as: props.as ?? `h${props.level}`,
  }),
);
</script>

<template>
  <component :is="resolved.tag" :class="resolved.class" :style="resolved.style">
    <slot />
  </component>
</template>
