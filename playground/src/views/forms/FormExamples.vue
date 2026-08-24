<script setup lang="ts">
import { computed, ref } from 'vue';
import { z } from 'zod';
import { Lock, Mail, User } from 'lucide-vue-next';
import {
  Button,
  DatePicker,
  Form,
  PinInput,
  RadioGroup,
  Slider,
  Text,
  TextArea,
  TextField,
  TimePicker,
  ToggleSwitch,
  useForm,
} from '@nativework/core';
import DemoPage from '../../components/DemoPage.vue';
import UsageBlock from '../../components/UsageBlock.vue';
import { toISODate } from '@nativework/core';

type Example = 'signup' | 'booking' | 'verify';
const active = ref<Example>('signup');
const tabs: { id: Example; label: string }[] = [
  { id: 'signup', label: 'Sign up' },
  { id: 'booking', label: 'Booking' },
  { id: 'verify', label: 'Verify' },
];

const today = toISODate(new Date());
const submitted = ref<string>('');

/* ------------------------------------------------------------- sign up */

const signupSchema = z.object({
  name: z.string().min(2, 'Use at least 2 characters'),
  email: z.email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[0-9]/, 'Include at least one number'),
  bio: z.string().max(160, 'Keep it under 160 characters').optional(),
  plan: z.enum(['free', 'pro', 'team'], { message: 'Pick a plan' }),
  updates: z.boolean(),
  terms: z.literal(true, { message: 'You have to accept the terms' }),
});

const signup = useForm({
  schema: signupSchema,
  initialValues: {
    name: '',
    email: '',
    password: '',
    bio: '',
    plan: 'free',
    updates: true,
    terms: false,
  },
  onSubmit: async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    submitted.value = `Account created for ${values.email}`;
  },
});

/* ------------------------------------------------------------- booking */

const bookingSchema = z
  .object({
    date: z.string().min(1, 'Pick a date'),
    time: z.string().min(1, 'Pick a time'),
    party: z.number().min(1).max(12),
    seating: z.enum(['inside', 'terrace', 'bar'], { message: 'Choose where to sit' }),
    notes: z.string().max(200, 'Keep it under 200 characters').optional(),
  })
  .refine((values) => values.seating !== 'bar' || values.party <= 4, {
    message: 'The bar seats at most four',
    path: ['party'],
  });

const booking = useForm({
  schema: bookingSchema,
  initialValues: { date: '', time: '19:30', party: 2, seating: 'inside', notes: '' },
  onSubmit: async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    submitted.value = `Table for ${values.party} on ${values.date} at ${values.time}`;
  },
});

/* -------------------------------------------------------------- verify */

const verifySchema = z.object({
  code: z.string().length(6, 'Enter all six digits'),
});

const verify = useForm({
  schema: verifySchema,
  initialValues: { code: '' },
  onSubmit: async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (values.code !== '123456') {
      verify.setError('code', 'That code is not right. Try 123456');
      return;
    }
    submitted.value = 'Device verified';
  },
});

const current = computed(() =>
  active.value === 'signup' ? signup : active.value === 'booking' ? booking : verify,
);

const code = `
const schema = z.object({
  email: z.email('Enter a valid email address'),
  party: z.number().min(1).max(12),
  terms: z.literal(true, { message: 'Accept the terms' }),
}).refine((v) => v.seating !== 'bar' || v.party <= 4, {
  message: 'The bar seats at most four',
  path: ['party'],           // cross-field errors land on the named control
})

const form = useForm({
  schema,
  initialValues: { email: '', party: 2, terms: false },
  onSubmit: async (values) => { await api.save(values) },
})

<Form :form="form">
  <TextField name="email" label="Email" required />
  <Slider name="party" :min="1" :max="12" show-value />
  <ToggleSwitch name="terms" label="Accept the terms" required />

  <Button type="submit" :loading="form.isSubmitting.value">Save</Button>
</Form>

// Server-side failures go back onto a field:
form.setError('code', 'That code is not right')
// And the rest of the surface:
form.values / form.errors / form.isValid / form.isDirty / form.reset()
`;
</script>

<template>
  <DemoPage
    title="Complete forms"
    back-to="forms"
    subtitle="Three real forms. One Zod object per form drives every control, including cross-field rules and server-side errors."
  >
    <div class="flex gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="px-3 py-1.5 rounded-lg text-sm border transition-colors"
        :class="
          active === tab.id
            ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
            : 'bg-gray-950 border-gray-800 text-gray-400'
        "
        @click="((active = tab.id), (submitted = ''))"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Sign up -->
    <Form
      v-if="active === 'signup'"
      :form="signup"
      class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5"
    >
      <TextField name="name" label="Full name" placeholder="Ada Lovelace" required clearable>
        <template #prefix><User :size="16" class="text-gray-500 shrink-0" /></template>
      </TextField>
      <TextField
        name="email"
        type="email"
        label="Email"
        placeholder="ada@example.com"
        inputmode="email"
        autocomplete="email"
        required
      >
        <template #prefix><Mail :size="16" class="text-gray-500 shrink-0" /></template>
      </TextField>
      <TextField
        name="password"
        type="password"
        label="Password"
        placeholder="At least 8 characters"
        hint="Needs a number in there somewhere"
        revealable
        required
      >
        <template #prefix><Lock :size="16" class="text-gray-500 shrink-0" /></template>
      </TextField>
      <TextArea name="bio" label="Short bio" :maxlength="160" counter placeholder="Optional" />
      <RadioGroup
        name="plan"
        label="Plan"
        required
        :options="[
          { label: 'Free', value: 'free', hint: 'One project' },
          { label: 'Pro', value: 'pro', hint: 'Unlimited projects' },
          { label: 'Team', value: 'team', hint: 'Seats and shared billing' },
        ]"
      />
      <ToggleSwitch name="updates" label="Product updates" hint="Release notes, no marketing" />
      <ToggleSwitch name="terms" label="Accept the terms" required />

      <div class="flex items-center gap-3 pt-1">
        <Button type="submit" :loading="signup.isSubmitting.value">Create account</Button>
        <Button
          type="button"
          variant="ghost"
          :disabled="!signup.isDirty.value"
          @click="((submitted = ''), signup.reset())"
        >
          Reset
        </Button>
      </div>
    </Form>

    <!-- Booking -->
    <Form
      v-else-if="active === 'booking'"
      :form="booking"
      class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5"
    >
      <DatePicker name="date" label="Date" :min="today" required />
      <TimePicker name="time" label="Time" :minute-step="15" required />
      <Slider name="party" label="Party size" :min="1" :max="12" :step="1" show-value />
      <RadioGroup
        name="seating"
        label="Seating"
        variant="dot"
        orientation="horizontal"
        :options="[
          { label: 'Inside', value: 'inside' },
          { label: 'Terrace', value: 'terrace' },
          { label: 'Bar', value: 'bar' },
        ]"
      />
      <TextArea name="notes" label="Anything we should know?" :maxlength="200" counter />

      <Text variant="caption" color="tertiary">
        Cross-field rule: choose the bar with a party over four and the error lands on the slider.
      </Text>

      <Button type="submit" :loading="booking.isSubmitting.value">Book table</Button>
    </Form>

    <!-- Verify -->
    <Form v-else :form="verify" class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5">
      <Text variant="footnote" color="secondary" align="center">
        We sent a six digit code to ada@example.com
      </Text>
      <PinInput name="code" :groups="[3, 3]" required @complete="verify.handleSubmit()" />
      <Text variant="caption" color="tertiary" align="center">
        Completing the code submits. Anything but 123456 comes back as a server-side error.
      </Text>
      <Button type="submit" full-width :loading="verify.isSubmitting.value">Verify</Button>
    </Form>

    <!-- Live state -->
    <section class="space-y-3">
      <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Form state</h2>
      <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
        <div class="flex flex-wrap gap-2">
          <span
            v-for="flag in [
              { label: 'valid', on: current.isValid.value },
              { label: 'dirty', on: current.isDirty.value },
              { label: 'submitting', on: current.isSubmitting.value },
            ]"
            :key="flag.label"
            class="px-2 py-1 rounded-md text-xs border"
            :class="
              flag.on
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                : 'bg-gray-950 border-gray-800 text-gray-500'
            "
          >
            {{ flag.label }}
          </span>
        </div>
        <pre class="text-xs text-gray-400 overflow-x-auto">{{ JSON.stringify(current.values, null, 2) }}</pre>
        <pre
          v-if="Object.keys(current.errors).length"
          class="text-xs text-rose-300 overflow-x-auto"
        >{{ JSON.stringify(current.errors, null, 2) }}</pre>
        <div v-if="submitted" class="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
          <Text variant="footnote" color="success">{{ submitted }}</Text>
        </div>
      </div>
    </section>

    <UsageBlock :code="code" />
  </DemoPage>
</template>
