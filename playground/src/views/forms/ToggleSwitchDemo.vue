<script setup lang="ts">
import { ref } from 'vue';
import { Text, ToggleSwitch } from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const airplane = ref(false);
const wifi = ref(true);
const bluetooth = ref(true);
const stacked = ref(false);
const custom = ref(true);
const small = ref(true);
const large = ref(false);
const errored = ref(false);
const changes = ref(0);

const code = `
<!-- Settings row: label left, switch right (the default) -->
<ToggleSwitch v-model="wifi" label="Wi-Fi" hint="Connected to Home" />

<!-- Bound to a form. A must-accept switch wants z.literal(true), since
     false is a legitimate value and so never counts as "empty". -->
<ToggleSwitch name="terms" label="Accept the terms" required />
// z.object({ terms: z.literal(true, { message: 'Accept the terms' }) })

<ToggleSwitch
  v-model="value"
  layout="stacked"     <!-- inline (default) | stacked -->
  size="lg"            <!-- sm | md | lg -->
  on-color="#f59e0b"
  off-color="#374151"
  disabled
  @change="onChange"
/>
`;
</script>

<template>
  <DemoPage
    title="ToggleSwitch"
    back-to="forms"
    subtitle="The thumb is draggable, not just tappable: release past halfway and it lands there. Tap, label click, Space and arrow keys all work."
  >
    <DemoSection title="Settings rows" flush>
      <div class="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
        <div class="p-4"><ToggleSwitch v-model="airplane" label="Airplane mode" /></div>
        <div class="p-4"><ToggleSwitch v-model="wifi" label="Wi-Fi" hint="Connected to Home" /></div>
        <div class="p-4">
          <ToggleSwitch v-model="bluetooth" label="Bluetooth" hint="2 devices connected" />
        </div>
      </div>
    </DemoSection>

    <DemoSection title="Layout" description="Stacked puts the switch under the label.">
      <ToggleSwitch
        v-model="stacked"
        layout="stacked"
        label="Stacked layout"
        hint="Useful in narrow columns"
      />
    </DemoSection>

    <DemoSection title="Sizes">
      <ToggleSwitch v-model="small" size="sm" label="Small" />
      <ToggleSwitch v-model="wifi" size="md" label="Medium" />
      <ToggleSwitch v-model="large" size="lg" label="Large" />
    </DemoSection>

    <DemoSection title="Colors and states">
      <ToggleSwitch
        v-model="custom"
        label="Custom colors"
        on-color="#f59e0b"
        off-color="#4b5563"
        @change="changes++"
      />
      <ToggleSwitch :model-value="true" label="Disabled on" disabled />
      <ToggleSwitch :model-value="false" label="Disabled off" disabled />
      <ToggleSwitch v-model="errored" label="With an error" error="You need to turn this on" />
      <Text variant="footnote" color="tertiary">change events: {{ changes }}</Text>
    </DemoSection>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
