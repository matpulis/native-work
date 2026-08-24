# Forms & validation

Every control works three ways, and the same component covers all three: bound to a form by
`name`, standalone with `v-model` and its own schema, or fully controlled.

## Bound to a form

One Zod object describes the whole form. Issues are routed to fields by path.

```vue
<script setup lang="ts">
import { z } from 'zod';
import { Button, Form, TextField, ToggleSwitch } from '@nativework/core';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  // `required` cannot express must-accept: false is a legitimate boolean
  terms: z.literal(true, { message: 'You have to accept the terms' }),
});

async function save(values) {
  await api.signUp(values);
}
</script>

<template>
  <Form :schema="schema" :initial-values="{ email: '', terms: false }" @submit="save">
    <template #default="{ isValid, isSubmitting }">
      <TextField name="email" label="Email" required />
      <ToggleSwitch name="terms" label="Accept the terms" required />
      <Button type="submit" :disabled="!isValid" :loading="isSubmitting">Create account</Button>
    </template>
  </Form>
</template>
```

## Owning the controller

When the state is needed outside the template, build it yourself and hand it over:

```ts
import { useForm } from '@nativework/core';

const form = useForm({ schema, initialValues, onSubmit });
```

```vue
<Form :form="form">...</Form>
```

```ts
form.values        // reactive values
form.errors        // { field: message }
form.touched
form.isValid       // computed, checks the schema against current values
form.isDirty
form.isSubmitting
form.submitCount

form.setValue(name, value);
form.setError(name, message);   // server-side failures
form.validate();                // whole form
form.validateField(name);
form.reset(nextValues?);
form.handleSubmit(event?);
```

See [useForm](/composables/use-form) for the full reference.

## Standalone

No form, no `name`, just a schema on the field:

```vue
<TextField
  v-model="handle"
  :schema="z.string().min(3).regex(/^[a-z0-9_]+$/)"
  validate-on="input"
/>
```

## Validation timing

Resolved **field prop → form → config**:

```ts
validateOn:   'blur'    // 'input' | 'blur' | 'submit' | 'never'
revalidateOn: 'input'
```

The default reads the way people expect: nothing complains while you are still typing, but once
a field has shown an error it re-checks on every keystroke so the error clears as soon as it is
fixed.

## Cross-field rules

A `.refine()` with a `path` lands on that control:

```ts
const schema = z
  .object({ seating: z.enum(['inside', 'terrace', 'bar']), party: z.number().min(1).max(12) })
  .refine((values) => values.seating !== 'bar' || values.party <= 4, {
    message: 'The bar seats at most four',
    path: ['party'],     // the message appears under the party field
  });
```

## Server-side errors

```ts
const form = useForm({
  schema,
  onSubmit: async (values) => {
    const result = await api.verify(values);
    if (!result.ok) form.setError('code', result.message);
  },
});
```

## Required, and the boolean trap

`required` marks the label and, for empty-able values, adds a fallback message. It cannot
express "must be true", because `false` is a real value rather than an empty one. For a
must-accept switch use `z.literal(true)`.

## Controls

| Component | Value |
| --- | --- |
| [TextField](/components/text-field) | `string`, or `number` when `type="number"` |
| [TextArea](/components/text-area) | `string` |
| [ToggleSwitch](/components/toggle-switch) | `boolean` |
| [RadioGroup](/components/radio-group) | `string \| number \| boolean` |
| [Slider](/components/slider) | `number`, or `[from, to]` when `range` |
| [PinInput](/components/pin-input) | `string` |
| [DatePicker](/components/date-picker) | `"YYYY-MM-DD"`, or a tuple when `range` |
| [TimePicker](/components/time-picker) | `"HH:mm"` |
| [DateTimePicker](/components/date-time-picker) | `"YYYY-MM-DDTHH:mm"` |

All values are plain and serializable, no `Date` objects, no wrapper types, so they diff,
persist and validate without ceremony.

## Building your own control

`useField` gives a component the same wiring the built-ins use, form binding, validation,
errors, touched state, and `FieldShell` gives it the same label, hint and error layout. See
[useField](/composables/use-field).
