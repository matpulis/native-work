<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next';
import { Button, useNavigation } from '@nativework/core';

/** Shared chrome for every playground screen: scroller, sticky header, back. */
const props = defineProps<{ title: string; subtitle?: string; backTo?: string }>();

const { back, to } = useNavigation();

function goBack() {
  if (props.backTo) to(props.backTo, 'left');
  else back();
}
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="goBack">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white truncate">{{ title }}</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <p v-if="subtitle" class="text-gray-500 text-sm">{{ subtitle }}</p>
      <slot />
    </div>
  </div>
</template>
