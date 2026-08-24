<script setup lang="ts">
import { ref } from 'vue';
import { z } from 'zod';
import { Text, TextArea } from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const bio = ref('');
const notes = ref('Type a few lines and watch the field grow until it hits maxRows, then scroll.');
const fixed = ref('');
const feedback = ref('');

const feedbackSchema = z.string().min(20, 'Tell us a little more (20 characters minimum)');

const code = `
<TextArea v-model="bio" label="Short bio" :maxlength="160" counter auto-grow />

<TextArea
  v-model="notes"
  :rows="3"          <!-- starting height -->
  :max-rows="8"      <!-- grows to here, then scrolls -->
  auto-grow          <!-- on by default; :auto-grow="false" for a fixed box -->
  resize="vertical"  <!-- only applies when auto-grow is off -->
  variant="outlined"
  size="lg"
  placeholder="What happened?"
  :schema="z.string().min(20)"
/>
`;
</script>

<template>
  <DemoPage
    title="TextArea"
    back-to="forms"
    subtitle="Multiline input that grows with its content, sharing the validation and config of every other control."
  >
    <DemoSection title="Auto-growing" description="Grows to maxRows, then scrolls inside itself.">
      <TextArea v-model="notes" label="Notes" :rows="2" :max-rows="6" />
      <TextArea
        v-model="bio"
        label="Short bio"
        placeholder="What do you work on?"
        :maxlength="160"
        counter
      />
    </DemoSection>

    <DemoSection title="Fixed height" description="Turn auto-grow off to keep a stable box.">
      <TextArea
        v-model="fixed"
        label="Fixed at 4 rows"
        :rows="4"
        :auto-grow="false"
        resize="vertical"
        placeholder="Drag the corner to resize"
      />
    </DemoSection>

    <DemoSection title="Validation">
      <TextArea
        v-model="feedback"
        label="Feedback"
        :schema="feedbackSchema"
        placeholder="At least 20 characters"
        :maxlength="400"
        counter
      />
      <Text variant="footnote" color="tertiary">{{ feedback.length }} characters</Text>
    </DemoSection>

    <DemoSection title="States">
      <TextArea model-value="Read only content" label="Readonly" readonly :rows="2" />
      <TextArea model-value="Disabled content" label="Disabled" disabled :rows="2" />
    </DemoSection>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
