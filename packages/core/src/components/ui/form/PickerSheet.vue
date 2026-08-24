<script setup lang="ts">
import { computed } from 'vue';
import ActionSheet from '../ActionSheet.vue';
import Text from '../Text.vue';

/** Cancel / title / Done chrome around a picker panel, presented in the bottom sheet. */
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title?: string;
    cancelLabel?: string;
    confirmLabel?: string;
    clearLabel?: string;
    clearable?: boolean;
  }>(),
  { cancelLabel: 'Cancel', confirmLabel: 'Done', clearLabel: 'Clear', clearable: false },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [];
  cancel: [];
  clear: [];
}>();

const open = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value);
    // Dismissing by drag or backdrop counts as cancelling.
    if (!value) emit('cancel');
  },
});
</script>

<template>
  <ActionSheet v-model="open" mode="content" handle-only>
    <div
      class="px-4"
      :style="{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }"
    >
      <div class="flex items-center justify-between gap-3 mb-3">
        <button type="button" class="py-2 -ml-1 px-1" @click="emit('cancel')">
          <Text variant="callout" as="span" color="secondary">{{ cancelLabel }}</Text>
        </button>
        <Text v-if="title" variant="headline" as="span">{{ title }}</Text>
        <button type="button" class="py-2 -mr-1 px-1" @click="emit('confirm')">
          <Text variant="callout" as="span" color="accent" weight="semibold">
            {{ confirmLabel }}
          </Text>
        </button>
      </div>

      <slot />

      <button
        v-if="clearable"
        type="button"
        class="w-full mt-3 py-2.5 rounded-xl bg-gray-800/60"
        @click="emit('clear')"
      >
        <Text variant="footnote" as="span" color="danger">{{ clearLabel }}</Text>
      </button>
    </div>
  </ActionSheet>
</template>
