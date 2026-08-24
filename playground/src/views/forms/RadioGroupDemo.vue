<script setup lang="ts">
import { ref } from 'vue';
import { Radio, RadioGroup, Text } from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const plan = ref('pro');
const theme = ref('system');
const shipping = ref('standard');
const tee = ref('m');
const disabledGroup = ref('a');
const errored = ref('');

const plans = [
  { label: 'Free', value: 'free', hint: 'One project, community support' },
  { label: 'Pro', value: 'pro', hint: 'Unlimited projects, priority support' },
  { label: 'Team', value: 'team', hint: 'Seats, roles and shared billing' },
  { label: 'Enterprise', value: 'enterprise', hint: 'Contact sales', disabled: true },
];

const code = `
<!-- Declarative options -->
<RadioGroup v-model="plan" label="Plan" :options="plans" required />
// plans: [{ label: 'Pro', value: 'pro', hint: 'Unlimited', disabled: false }]

<!-- Or write the children yourself -->
<RadioGroup v-model="theme" label="Theme" variant="dot" orientation="horizontal">
  <Radio value="light" label="Light" />
  <Radio value="dark" label="Dark" />
  <Radio value="system" label="System" />
</RadioGroup>

<RadioGroup
  v-model="value"
  variant="list"           <!-- list (rows with a check) | dot (classic radio) -->
  orientation="vertical"   <!-- vertical | horizontal -->
  size="sm"
  name="plan"              <!-- binds to <Form> -->
  @change="onChange"
/>
`;
</script>

<template>
  <DemoPage
    title="RadioGroup"
    back-to="forms"
    subtitle="The group is a single tab stop; arrow keys move between options the way native radios do."
  >
    <DemoSection
      title="List variant"
      description="Full-width rows with a checkmark, the settings-app look."
    >
      <RadioGroup v-model="plan" label="Plan" :options="plans" required />
      <Text variant="footnote" color="tertiary">plan: {{ plan }}</Text>
    </DemoSection>

    <DemoSection title="Dot variant">
      <RadioGroup v-model="shipping" label="Shipping" variant="dot">
        <Radio value="standard" label="Standard" hint="3-5 business days" />
        <Radio value="express" label="Express" hint="Next business day" />
        <Radio value="pickup" label="Collect in store" hint="Ready in an hour" />
      </RadioGroup>
    </DemoSection>

    <DemoSection title="Horizontal">
      <RadioGroup v-model="theme" label="Theme" variant="dot" orientation="horizontal">
        <Radio value="light" label="Light" />
        <Radio value="dark" label="Dark" />
        <Radio value="system" label="System" />
      </RadioGroup>
      <RadioGroup
        v-model="tee"
        label="Size"
        orientation="horizontal"
        size="sm"
        :options="[
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
        ]"
      />
    </DemoSection>

    <DemoSection title="States">
      <RadioGroup
        v-model="disabledGroup"
        label="Disabled group"
        disabled
        :options="[
          { label: 'Option A', value: 'a' },
          { label: 'Option B', value: 'b' },
        ]"
      />
      <RadioGroup
        v-model="errored"
        label="With an error"
        error="Pick one to continue"
        :options="[
          { label: 'Yes', value: 'yes' },
          { label: 'No', value: 'no' },
        ]"
      />
    </DemoSection>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
