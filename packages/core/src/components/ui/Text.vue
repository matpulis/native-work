<script setup lang="ts">
import { computed } from 'vue';
import { useTypography, type TextProps } from '../../composables/useTypography';

const props = defineProps<TextProps>();

const { resolve } = useTypography();
const resolved = computed(() => resolve(props));
</script>

<template>
  <component :is="resolved.tag" :class="resolved.class" :style="resolved.style">
    <slot />
  </component>
</template>
