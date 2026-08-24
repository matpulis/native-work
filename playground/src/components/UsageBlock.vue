<script setup lang="ts">
/** Interpolated rather than inlined, so snippets need no HTML escaping. */
defineProps<{ code: string; title?: string }>();
</script>

<template>
  <section class="space-y-3">
    <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
      {{ title ?? 'Implementation' }}
    </h2>
    <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
      <pre class="text-sm text-gray-300"><code>{{ code.trim() }}</code></pre>
    </div>
  </section>
</template>
