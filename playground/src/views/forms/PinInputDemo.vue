<script setup lang="ts">
import { ref } from 'vue';
import { PinInput, Text } from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import DemoSection from '../../components/DemoSection.vue';
import UsageBlock from '../../components/UsageBlock.vue';

const smsCode = ref('');
const doorCode = ref('1234');
const licence = ref('');
const initials = ref('');
const plain = ref('');
const small = ref('');
const tight = ref('');
const lastComplete = ref('');

const code = `
<!-- Grouping is just cell counts; the separator sits between groups -->
<PinInput v-model="code" :groups="[3, 3]" />                       <!-- ___-___ -->
<PinInput v-model="code" :groups="[2, 2, 2]" separator="·" mask /> <!-- __·__·__ -->
<PinInput v-model="key"  :groups="[4, 4, 4]" mode="alphanumeric" />
<PinInput v-model="pin"  :length="4" separator="" />               <!-- plain gap -->

<!-- Long codes narrow their cells and gaps to stay on one line -->
<PinInput v-model="key" :groups="[4, 4, 4]" :min-cell-width="16" />

<PinInput
  v-model="code"
  mode="numeric"          <!-- numeric | alpha | alphanumeric -->
  :allow="/[A-F0-9]/"     <!-- or take over the character set entirely -->
  :uppercase="true"       <!-- letters are upper-cased as you type -->
  mask mask-char="•"
  placeholder="○"         <!-- shown in empty cells -->
  size="sm"
  autocomplete="one-time-code"   <!-- lets iOS and Android fill SMS codes -->
  @complete="verify"             <!-- fires when the last cell fills -->
/>

<!-- Slots for full control of the cells and separators -->
<PinInput v-model="code" :groups="[3, 3]">
  <template #separator><span class="mx-2">→</span></template>
  <template #cell="{ char, active }">...</template>
</PinInput>
`;
</script>

<template>
  <DemoPage
    title="PinInput"
    back-to="forms"
    subtitle="One real input sits behind the cells, so paste, SMS autofill and the mobile keyboard all behave; the cells are drawn on top."
  >
    <DemoSection title="Grouping" description="The same control, split differently.">
      <PinInput
        v-model="smsCode"
        label="Verification code"
        :groups="[3, 3]"
        hint="Numeric, split 3-3"
        @complete="(value) => (lastComplete = value)"
      />
      <PinInput
        v-model="doorCode"
        label="Door code"
        :groups="[2, 2, 2]"
        separator="·"
        mask
        hint="Masked, split 2-2-2"
      />
      <PinInput
        v-model="plain"
        label="No separator"
        :length="4"
        separator=""
        hint="Four cells, plain gap"
      />
    </DemoSection>

    <DemoSection title="Character sets">
      <PinInput
        v-model="licence"
        label="Licence key"
        :groups="[4, 4, 4]"
        mode="alphanumeric"
        size="sm"
        placeholder="○"
        hint="Letters and digits, upper-cased as you type"
      />
      <PinInput
        v-model="initials"
        label="Initials"
        :length="3"
        mode="alpha"
        separator=""
        hint="Letters only"
      />
    </DemoSection>

    <DemoSection title="Sizes and states">
      <PinInput v-model="small" label="Small" :groups="[3, 3]" size="sm" />
      <PinInput
        v-model="tight"
        label="Custom cell size"
        :groups="[4, 4]"
        :cell-width="28"
        :gap="4"
        size="sm"
        hint="cellWidth and gap override the derived sizes"
      />
      <PinInput model-value="4821" label="Disabled" :length="4" disabled />
      <PinInput model-value="12" label="With an error" :length="4" error="That code has expired" />
      <Text variant="footnote" color="tertiary">
        sms "{{ smsCode }}" · door "{{ doorCode }}" · licence "{{ licence }}" · last complete
        {{ lastComplete || '-' }}
      </Text>
    </DemoSection>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
