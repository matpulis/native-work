# useField

The other half of the form kit: what turns a component into a control that behaves like the
built-ins. Every one of them, `TextField` through `PinInput`, is a thin wrapper around this.

```ts
const {
  id,           // stable id for the input, and `${id}-message` for its message
  value,        // writable computed; reads the form when bound, local state otherwise
  error,        // controlled error, else the form's, else the local one
  hasError,
  touched,
  disabled,     // the field's own, or inherited from the form
  required,
  describedBy,  // pass to aria-describedby
  onInput,      // set the value and validate per validateOn
  onBlur,       // mark touched and validate per validateOn
  setTouched,
  validate,     // force a validation, returns the message
} = useField<string>(props, emit, { defaultValue: '' });
```

## What it wires

- **Binding**: with a `name` and an ancestor `<Form>`, the value lives in the form. Without
  either, it is local `v-model` state. The component does not care which.
- **Registration**: bound fields register their schema and required flag with the form, so
  submit-time validation covers them even if they were never touched.
- **Timing**: resolves `validateOn` / `revalidateOn` from prop → form → config, and applies the
  "quiet until it has spoken, then live" rule.
- **Errors**: an `error` prop always wins, so a control can be driven externally.

## A minimal control

```vue
<script setup lang="ts">
import { FieldShell, useField, type FieldProps } from '@nativework/core';

interface Props extends FieldProps {
  modelValue?: string;
}
const props = defineProps<Props>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const { id, value, error, disabled, describedBy, onInput, onBlur } = useField<string>(
  props,
  emit,
  { defaultValue: '' },
);
</script>

<template>
  <FieldShell :label="label" :hint="hint" :error="error" :required="required" :input-id="id">
    <input
      :id="id"
      :value="value"
      :disabled="disabled"
      :aria-describedby="describedBy"
      @input="onInput($event.target.value)"
      @blur="onBlur"
    />
  </FieldShell>
</template>
```

Extending `FieldProps` is what gives your control `name`, `schema`, `label`, `hint`, `error`,
`required`, `disabled`, `validateOn` and `revalidateOn` for free.
