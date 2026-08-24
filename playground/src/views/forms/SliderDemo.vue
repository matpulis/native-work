<script setup lang="ts">
import { ref } from 'vue';
import { Slider, Text } from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const volume = ref(35);
const brightness = ref(70);
const price = ref<[number, number]>([120, 340]);
const nights = ref<[number, number]>([2, 5]);
const quality = ref(2);
const temperature = ref(0.35);
const small = ref(40);
const large = ref(60);

const code = `
<Slider v-model="volume" label="Volume" show-value :format-value="(v) => \`\${v}%\`" />

<!-- Two thumbs: modelValue becomes [from, to] -->
<Slider
  v-model="price"
  range
  :min="0" :max="500" :step="10"
  :min-range="50"        <!-- thumbs push instead of crossing -->
/>

<!-- Marks, with snapping and labels -->
<Slider
  v-model="quality"
  :min="0" :max="3" :step="1"
  :marks="[{ value: 0, label: 'Draft' }, { value: 3, label: 'Max' }]"
  snap-to-marks
  show-mark-labels
  tooltip="always"       <!-- never | active (default) | always -->
/>

<Slider
  v-model="value"
  size="lg"
  fill-color="#f59e0b"
  track-color="#374151"
  thumb-color="#ffffff"
  haptic-on-step
  @change="onRelease"    <!-- fires once, on release -->
/>
`;
</script>

<template>
  <DemoPage
    title="Slider"
    back-to="forms"
    subtitle="Press anywhere on the track to jump there and grab the nearer thumb. Arrows step, PageUp/Down jump ten, Home/End go to the ends."
  >
    <DemoSection title="Single value">
      <Slider v-model="volume" label="Volume" show-value :format-value="(v) => `${v}%`" />
      <Slider
        v-model="brightness"
        label="Brightness"
        show-value
        fill-color="#f59e0b"
        :format-value="(v) => `${v}%`"
      />
    </DemoSection>

    <DemoSection title="Range" description="Thumbs push against each other rather than crossing.">
      <Slider
        v-model="price"
        range
        label="Price"
        :min="0"
        :max="500"
        :step="10"
        :min-range="50"
        show-value
        :format-value="(v) => `$${v}`"
        hint="Kept at least $50 apart"
      />
      <Slider v-model="nights" range label="Nights" :min="1" :max="14" :step="1" show-value />
    </DemoSection>

    <DemoSection title="Marks">
      <Slider
        v-model="quality"
        label="Export quality"
        :min="0"
        :max="3"
        :step="1"
        snap-to-marks
        show-mark-labels
        tooltip="never"
        :marks="[
          { value: 0, label: 'Draft' },
          { value: 1, label: 'Good' },
          { value: 2, label: 'High' },
          { value: 3, label: 'Max' },
        ]"
      />
      <Slider
        v-model="temperature"
        label="Temperature"
        :min="0"
        :max="1"
        :step="0.05"
        show-value
        tooltip="always"
        :format-value="(v) => v.toFixed(2)"
      />
    </DemoSection>

    <DemoSection title="Sizes and states">
      <Slider v-model="small" size="sm" label="Small" show-value />
      <Slider v-model="large" size="lg" label="Large" show-value />
      <Slider :model-value="60" label="Disabled" disabled show-value />
      <Text variant="footnote" color="tertiary" numeric>
        volume {{ volume }} · price {{ price[0] }}-{{ price[1] }} · quality {{ quality }}
      </Text>
    </DemoSection>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
