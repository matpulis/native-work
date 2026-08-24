<script setup lang="ts">
import { ref } from 'vue';

/**
 * Live example surface. Everything inside runs against the real library, so the
 * docs cannot show something the components no longer do.
 */
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    /** Constrain to a phone-ish column, the right context for these components. */
    narrow?: boolean;
    /** Clip overlays to the demo instead of the page. */
    contained?: boolean;
    padded?: boolean;
  }>(),
  { narrow: true, padded: true },
);

const stage = ref<HTMLElement | null>(null);
</script>

<template>
  <div class="nw-demo">
    <div v-if="title || description" class="nw-demo__header">
      <p v-if="title" class="nw-demo__title">{{ title }}</p>
      <p v-if="description" class="nw-demo__description">{{ description }}</p>
    </div>

    <div
      ref="stage"
      class="nw-demo__stage"
      :class="{
        'nw-demo__stage--narrow': narrow,
        'nw-demo__stage--flush': !padded,
        'nw-demo__stage--contained': contained,
      }"
    >
      <slot :stage="stage" />
    </div>

    <div v-if="$slots.code" class="nw-demo__code">
      <slot name="code" />
    </div>
  </div>
</template>

<style scoped>
.nw-demo {
  margin: 24px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  overflow: hidden;
  background: var(--vp-c-bg-alt);
}

.nw-demo__header {
  padding: 12px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.nw-demo__title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.nw-demo__description {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

/* The components are built for a dark, phone-sized surface. */
.nw-demo__stage {
  padding: 20px;
  background: #030712;
  color: #f3f4f6;
  position: relative;
}

.nw-demo__stage--flush {
  padding: 0;
}

/* A transform makes this the containing block for teleported overlays, so a
   sheet or dialog stays inside the demo instead of covering the page. */
.nw-demo__stage--contained {
  transform: translateZ(0);
  overflow: hidden;
  min-height: 340px;
}

.nw-demo__stage--narrow > :deep(*) {
  max-width: 360px;
  margin-inline: auto;
}

.nw-demo__code :deep(div[class*='language-']) {
  margin: 0;
  border-radius: 0;
}

.nw-demo__code :deep(div[class*='language-']) pre {
  border-radius: 0;
}
</style>
