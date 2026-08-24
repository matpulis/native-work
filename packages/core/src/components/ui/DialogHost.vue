<script setup lang="ts">
import DialogConfirm from './DialogConfirm.vue';
import DialogPrompt from './DialogPrompt.vue';
import { dialogQueue } from '../../composables/useDialog';
import type { PortalTarget } from '../../composables/usePortal';

/** Mount once, near the app root, to enable useDialog()'s promise-based calls. */
defineProps<{ teleportTo?: PortalTarget }>();

const queue = dialogQueue();
</script>

<template>
  <template v-for="request in queue" :key="request.id">
    <DialogPrompt
      v-if="request.kind === 'prompt'"
      v-model="request.open"
      v-bind="request.options"
      :teleport-to="teleportTo"
      @confirm="(value) => request.settle(value)"
      @cancel="request.settle(null)"
    />
    <DialogConfirm
      v-else
      v-model="request.open"
      v-bind="request.options"
      :show-cancel="request.kind === 'confirm'"
      :teleport-to="teleportTo"
      @confirm="request.settle(true)"
      @cancel="request.settle(false)"
    />
  </template>
</template>
