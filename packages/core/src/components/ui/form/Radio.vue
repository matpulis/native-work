<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue';
import { Check } from 'lucide-vue-next';
import Text from '../Text.vue';
import { useFormConfig } from '../../../composables/useFormConfig';
import { useRadioGroupContext, type RadioValue } from '../../../composables/useRadioGroup';

const props = defineProps<{
  value: RadioValue;
  label?: string;
  hint?: string;
  disabled?: boolean;
}>();

const group = useRadioGroupContext();
const { config, tokensFor } = useFormConfig();

const tokens = computed(() => tokensFor(group?.size.value));
const variant = computed(() => group?.variant.value ?? 'list');
const isDisabled = computed(() => !!props.disabled || !!group?.disabled.value);
const isSelected = computed(() => group?.value.value === props.value);

onMounted(() => group?.register({ value: props.value, disabled: !!props.disabled }));
onUnmounted(() => group?.unregister(props.value));
watch(
  () => props.disabled,
  () => {
    group?.unregister(props.value);
    group?.register({ value: props.value, disabled: !!props.disabled });
  },
);

function select() {
  if (isDisabled.value) return;
  group?.select(props.value);
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    select();
  }
}

const rowStyle = computed(() => {
  const t = tokens.value;
  const c = config.value;
  if (variant.value === 'dot') {
    return {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      cursor: isDisabled.value ? 'not-allowed' : 'pointer',
      opacity: isDisabled.value ? '0.5' : '1',
      textAlign: 'left',
    } as Record<string, string>;
  }
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    minHeight: `${t.minHeight}px`,
    padding: `${t.paddingY}px ${t.paddingX}px`,
    borderRadius: `${t.radius}px`,
    backgroundColor: c.colors.field,
    border: `${c.borderWidth}px solid ${
      isSelected.value ? c.colors.accent : group?.hasError.value ? c.colors.borderError : 'transparent'
    }`,
    cursor: isDisabled.value ? 'not-allowed' : 'pointer',
    opacity: isDisabled.value ? '0.5' : '1',
    textAlign: 'left',
    transition: `border-color ${c.duration}ms ease, background-color ${c.duration}ms ease`,
  } as Record<string, string>;
});

const dotStyle = computed(() => {
  const size = tokens.value.radioSize;
  const c = config.value;
  return {
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '9999px',
    border: `2px solid ${isSelected.value ? c.colors.accent : c.colors.track}`,
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: '0',
    marginTop: '1px',
    transition: `border-color ${c.duration}ms ease`,
  } as Record<string, string>;
});

const innerDotStyle = computed(() => ({
  width: `${Math.max(8, tokens.value.radioSize - 10)}px`,
  height: `${Math.max(8, tokens.value.radioSize - 10)}px`,
  borderRadius: '9999px',
  backgroundColor: config.value.colors.accent,
  transform: isSelected.value ? 'scale(1)' : 'scale(0)',
  transition: `transform ${config.value.duration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
}));
</script>

<template>
  <button
    type="button"
    role="radio"
    :aria-checked="isSelected"
    :aria-disabled="isDisabled || undefined"
    :disabled="isDisabled"
    :tabindex="group?.tabbable(value) ? 0 : -1"
    :style="rowStyle"
    class="outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    @click="select"
    @keydown="onKeydown"
  >
    <span v-if="variant === 'dot'" :style="dotStyle">
      <span :style="innerDotStyle" />
    </span>

    <span class="min-w-0 flex-1">
      <Text as="span" :variant="tokens.font" class="block">
        <slot>{{ label }}</slot>
      </Text>
      <Text v-if="hint" as="span" :variant="tokens.messageFont" color="tertiary" class="block">
        {{ hint }}
      </Text>
    </span>

    <Check
      v-if="variant === 'list' && isSelected"
      :size="18"
      class="shrink-0"
      :style="{ color: config.colors.accent }"
    />
  </button>
</template>
