<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  FormsProvider,
  RadioGroup,
  Slider,
  Text,
  TextArea,
  TextField,
  ToggleSwitch,
  type ControlSize,
  type ControlVariant,
  type ValidateTrigger,
} from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const size = ref<ControlSize>('md');
const variant = ref<ControlVariant>('filled');
const validateOn = ref<ValidateTrigger>('blur');
const accent = ref('#3b82f6');
const radius = ref(11);

const sizes: ControlSize[] = ['sm', 'md', 'lg'];
const variants: ControlVariant[] = ['filled', 'outlined', 'plain'];
const triggers: ValidateTrigger[] = ['blur', 'input', 'submit'];
const swatches = ['#3b82f6', '#22c55e', '#f59e0b', '#ec4899'];

const config = computed(() => ({
  size: size.value,
  variant: variant.value,
  validateOn: validateOn.value,
  colors: { accent: accent.value, borderFocus: accent.value },
  sizes: { [size.value]: { radius: radius.value } },
}));

const name = ref('');
const note = ref('');
const toggle = ref(true);
const choice = ref('a');
const level = ref(40);

const pill = 'px-3 py-1.5 rounded-lg text-sm border transition-colors capitalize';
function pillClass(active: boolean) {
  return active
    ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
    : 'bg-gray-950 border-gray-800 text-gray-400';
}

const code = `
// Defaults for every control live in one file:
// packages/core/src/config/forms.ts
//   sizes, colors, borderWidth, ringWidth, duration, haptics,
//   validateOn, revalidateOn, requiredMarker, messages, datetime

// Whole app, reactive:
provideFormConfig(() => ({ size: 'lg', variant: 'outlined' }))

// Or scoped to a subtree, and nested providers merge onto their parent:
<FormsProvider :config="{
  size: 'lg',
  variant: 'outlined',
  validateOn: 'input',
  colors: { accent: '#22c55e', borderFocus: '#22c55e' },
  sizes: { lg: { radius: 20 } },
}">
  <MyForm />
</FormsProvider>

// Any control can still override for itself:
<TextField size="sm" variant="plain" validate-on="submit" />
`;
</script>

<template>
  <DemoPage
    title="Appearance & validation"
    back-to="forms"
    subtitle="Nothing below is styled individually. These controls write into one config object that every field reads."
  >
    <DemoSection title="Config">
      <div class="flex items-center gap-3">
        <span class="text-sm text-gray-400 w-24 shrink-0">Size</span>
        <div class="flex gap-2">
          <button v-for="s in sizes" :key="s" :class="[pill, pillClass(size === s)]" @click="size = s">
            {{ s }}
          </button>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-sm text-gray-400 w-24 shrink-0">Variant</span>
        <div class="flex gap-2">
          <button
            v-for="v in variants"
            :key="v"
            :class="[pill, pillClass(variant === v)]"
            @click="variant = v"
          >
            {{ v }}
          </button>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-sm text-gray-400 w-24 shrink-0">Validate on</span>
        <div class="flex gap-2">
          <button
            v-for="t in triggers"
            :key="t"
            :class="[pill, pillClass(validateOn === t)]"
            @click="validateOn = t"
          >
            {{ t }}
          </button>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-sm text-gray-400 w-24 shrink-0">Accent</span>
        <div class="flex gap-2">
          <button
            v-for="color in swatches"
            :key="color"
            class="w-8 h-8 rounded-lg border-2 transition-transform"
            :class="accent === color ? 'border-white scale-110' : 'border-gray-700'"
            :style="{ backgroundColor: color }"
            :aria-label="color"
            @click="accent = color"
          />
        </div>
      </div>
      <label class="flex items-center gap-3">
        <span class="text-sm text-gray-400 w-24 shrink-0">Radius</span>
        <input v-model.number="radius" type="range" min="0" max="26" class="flex-1 accent-blue-500" />
        <span class="text-xs text-gray-500 tabular-nums w-10 text-right">{{ radius }}px</span>
      </label>
    </DemoSection>

    <FormsProvider :config="config">
      <DemoSection title="Every control, same config">
        <TextField v-model="name" label="Name" placeholder="Ada Lovelace" required clearable />
        <TextArea v-model="note" label="Note" :rows="2" :maxlength="120" counter />
        <ToggleSwitch v-model="toggle" label="Notifications" hint="Follows the accent too" />
        <RadioGroup
          v-model="choice"
          label="Choice"
          :options="[
            { label: 'Option A', value: 'a' },
            { label: 'Option B', value: 'b' },
          ]"
        />
        <Slider v-model="level" label="Level" show-value />
        <Text variant="footnote" color="tertiary">
          Validation fires on {{ validateOn }}, clear the name field and click away to see it.
        </Text>
      </DemoSection>
    </FormsProvider>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
