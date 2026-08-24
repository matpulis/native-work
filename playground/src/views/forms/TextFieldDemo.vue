<script setup lang="ts">
import { ref } from 'vue';
import { z } from 'zod';
import { AtSign, Mail, Search } from 'lucide-vue-next';
import { Text, TextField, type ControlVariant } from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const basic = ref('');
const email = ref('');
const password = ref('');
const handle = ref('');
const amount = ref<string | number>('');
const search = ref('');
const variants: ControlVariant[] = ['filled', 'outlined', 'plain'];
const perVariant = ref<Record<string, string>>({ filled: '', outlined: '', plain: '' });

const handleSchema = z
  .string()
  .min(3, 'At least 3 characters')
  .regex(/^[a-z0-9_]+$/, 'Lowercase letters, numbers and underscores only');

const code = `
<TextField v-model="email" label="Email" type="email" required clearable>
  <template #prefix><Mail :size="16" /></template>
</TextField>

<!-- Validates itself, no <Form> needed -->
<TextField
  v-model="handle"
  :schema="z.string().min(3)"
  validate-on="input"
  hint="Lowercase only"
/>

<!-- Inside a <Form>, bind by name and let the form schema drive it -->
<TextField name="email" label="Email" required />

<TextField
  v-model="value"
  type="password"        <!-- text | email | password | number | tel | url | search -->
  variant="outlined"     <!-- filled | outlined | plain -->
  size="lg"              <!-- sm | md | lg -->
  placeholder="At least 8 characters"
  hint="Shown under the field"
  :maxlength="40"
  counter                 <!-- shows 12/40 -->
  clearable               <!-- clear button once there is text -->
  revealable              <!-- eye toggle for password -->
  autocomplete="new-password"
  inputmode="email"
  enterkeyhint="done"
  readonly
  disabled
  @enter="submit"
/>
`;
</script>

<template>
  <DemoPage
    title="TextField"
    back-to="forms"
    subtitle="Single-line input with prefix and suffix slots, clearing, password reveal and a character counter."
  >
    <DemoSection title="Basics">
      <TextField v-model="basic" label="Full name" placeholder="Ada Lovelace" clearable />
      <TextField
        v-model="email"
        label="Email"
        type="email"
        placeholder="ada@example.com"
        inputmode="email"
        autocomplete="email"
        required
      >
        <template #prefix><Mail :size="16" class="text-gray-500 shrink-0" /></template>
      </TextField>
      <TextField
        v-model="password"
        label="Password"
        type="password"
        placeholder="At least 8 characters"
        hint="Reveal with the eye"
        revealable
      />
    </DemoSection>

    <DemoSection title="Variants" description="Set per field, or once for everything via the config.">
      <TextField
        v-for="variant in variants"
        :key="variant"
        v-model="perVariant[variant]"
        :variant="variant"
        :label="variant"
        :placeholder="`${variant} field`"
      />
    </DemoSection>

    <DemoSection title="Sizes">
      <TextField model-value="Small" size="sm" label="sm" />
      <TextField model-value="Medium" size="md" label="md" />
      <TextField model-value="Large" size="lg" label="lg" />
    </DemoSection>

    <DemoSection
      title="Validation"
      description="A Zod schema on the field itself validates against plain v-model."
    >
      <TextField
        v-model="handle"
        label="Handle"
        :schema="handleSchema"
        validate-on="input"
        placeholder="ada_lovelace"
        clearable
      >
        <template #prefix><AtSign :size="16" class="text-gray-500 shrink-0" /></template>
      </TextField>
      <Text variant="footnote" color="tertiary">handle: "{{ handle }}"</Text>
    </DemoSection>

    <DemoSection title="Extras">
      <TextField
        v-model="amount"
        type="number"
        label="Amount"
        placeholder="0"
        inputmode="decimal"
        hint="type=number emits a number, not a string"
      >
        <template #prefix><span class="text-gray-500">$</span></template>
      </TextField>
      <TextField v-model="search" type="search" label="Search" placeholder="Find anything" clearable>
        <template #prefix><Search :size="16" class="text-gray-500 shrink-0" /></template>
      </TextField>
      <TextField model-value="Counted" label="With counter" :maxlength="24" counter />
      <TextField model-value="Read only" label="Readonly" readonly />
      <TextField model-value="Disabled" label="Disabled" disabled />
      <TextField model-value="" label="With an error" error="Something was not right" />
    </DemoSection>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
