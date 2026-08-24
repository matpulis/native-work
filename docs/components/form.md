<script setup>
import { ref } from 'vue';
import { z } from 'zod';
import { useForm } from '@nativework/core';

const submitted = ref('');
const schema = z.object({
  email: z.email('Enter a valid email address'),
  party: z.number().min(1).max(12),
  seating: z.enum(['inside', 'terrace', 'bar'], { message: 'Choose where to sit' }),
  terms: z.literal(true, { message: 'You have to accept the terms' }),
}).refine((values) => values.seating !== 'bar' || values.party <= 4, {
  message: 'The bar seats at most four',
  path: ['party'],
});

const form = useForm({
  schema,
  initialValues: { email: '', party: 2, seating: 'inside', terms: false },
  onSubmit: async (values) => {
    await new Promise((r) => setTimeout(r, 800));
    submitted.value = `Booked for ${values.email}`;
  },
});
</script>

# Form

`<Form>` provides a validation context to the controls inside it. Any control with a `name`
binds to it: reading its value, publishing its errors, and joining submit-time validation.

<Demo title="Try submitting empty, then set seating to Bar with a party over four" :narrow="false">
  <Form :form="form" class="space-y-4">
    <TextField name="email" label="Email" type="email" placeholder="ada@example.com" required />
    <Slider name="party" label="Party size" :min="1" :max="12" show-value />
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
    <ToggleSwitch name="terms" label="Accept the terms" required />
    <div class="flex items-center gap-3">
      <Button type="submit" :loading="form.isSubmitting.value">Book</Button>
      <Text variant="footnote" :color="form.isValid.value ? 'success' : 'tertiary'">
        {{ form.isValid.value ? 'Ready' : 'Incomplete' }}
      </Text>
    </div>
    <Text v-if="submitted" variant="footnote" color="success">{{ submitted }}</Text>
  </Form>
</Demo>

## Two ways to build it

```vue
<!-- Form owns the controller -->
<Form :schema="schema" :initial-values="initial" @submit="save">
  <template #default="{ values, errors, isValid, isDirty, isSubmitting, submit, reset }">...</template>
</Form>
```

```ts
// Or you own it, and the state is available outside the template
const form = useForm({ schema, initialValues, onSubmit });
```

```vue
<Form :form="form">...</Form>
```

## Error routing

Zod issues are matched to controls by the **first segment of the issue path**, so a
`.refine()` with `path: ['party']` shows its message under the party slider, as the demo above
does. Paths with no control mounted still block submission rather than passing silently.

Server-side failures go back the same way:

```ts
form.setError('email', 'That address is already registered');
```

## Submission

`handleSubmit` marks every field touched, validates, and only then calls `onSubmit`. While the
promise is in flight `isSubmitting` is true and, unless `disableWhileSubmitting` is `false` -
every control inside the form is disabled, so a double submit is impossible.

<ApiTable name="Form" />
