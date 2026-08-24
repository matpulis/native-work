<script setup lang="ts">
import { computed } from 'vue';
import Text from '../Text.vue';
import { useFormConfig } from '../../../composables/useFormConfig';
import type { ControlSize } from '../../../config/forms';

/** Label, required marker, control slot and the hint/error line, shared by every control. */
const props = defineProps<{
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  size?: ControlSize;
  inputId?: string;
  labelId?: string;
  messageId?: string;
  /** 'inline' puts the control beside the label, the way a settings row reads. */
  layout?: 'stacked' | 'inline';
  disabled?: boolean;
}>();

const { config, tokensFor } = useFormConfig();
const tokens = computed(() => tokensFor(props.size));
const inline = computed(() => props.layout === 'inline');
const message = computed(() => props.error || props.hint);
</script>

<template>
  <div class="w-full" :style="{ opacity: disabled ? 0.5 : 1 }">
    <div
      :class="inline ? 'flex items-center justify-between' : 'flex flex-col items-stretch'"
      :style="{ gap: `${inline ? 16 : tokens.gap}px` }"
    >
      <div
        v-if="label || $slots.trailing"
        :class="inline ? 'min-w-0 flex-1' : 'flex items-baseline justify-between gap-3'"
      >
        <label :id="labelId" :for="inputId" :class="inline ? 'min-w-0 flex-1 cursor-pointer' : 'cursor-pointer'">
        <Text :variant="tokens.labelFont" as="span" :color="error ? 'danger' : 'primary'">
          {{ label }}
        </Text>
        <Text
          v-if="required && config.showRequiredMarker"
          as="span"
          :variant="tokens.labelFont"
          color="danger"
        >
          {{ ' ' + config.requiredMarker }}
        </Text>
        </label>
        <slot name="trailing" />
      </div>

      <div :class="inline ? 'shrink-0' : 'w-full'">
        <slot />
      </div>
    </div>

    <Text
      v-if="message"
      :id="messageId"
      :variant="tokens.messageFont"
      :color="error ? 'danger' : 'tertiary'"
      :role="error ? 'alert' : undefined"
      :style="{ marginTop: `${tokens.gap}px` }"
    >
      {{ message }}
    </Text>
  </div>
</template>
