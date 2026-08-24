<script setup lang="ts">
defineProps<{ title: string; description?: string; flush?: boolean }>();
</script>

<template>
  <section class="space-y-3">
    <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">{{ title }}</h2>
    <p v-if="description" class="text-gray-500 text-sm">{{ description }}</p>
    <div :class="flush ? '' : 'bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5'">
      <slot />
    </div>
  </section>
</template>
