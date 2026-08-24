# FieldShell

The label, required marker, hint and error layout that every built-in control uses. Reach for it
when you are building a control of your own and want it to sit consistently beside the others.

```vue
<script setup lang="ts">
import { FieldShell, useField } from '@nativework/core';

const props = defineProps<{ modelValue?: string; name?: string; label?: string }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const { id, value, error, disabled, describedBy, onInput, onBlur } = useField<string>(
  props,
  emit,
  { defaultValue: '' },
);
</script>

<template>
  <FieldShell
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :input-id="id"
    :message-id="`${id}-message`"
    :disabled="disabled"
  >
    <MyControl
      :id="id"
      :value="value"
      :aria-describedby="describedBy"
      @input="onInput"
      @blur="onBlur"
    />
  </FieldShell>
</template>
```

## Layout

`layout="stacked"` (the default) puts the label above the control; `layout="inline"` puts them
side by side, which is what `ToggleSwitch` uses for its settings rows.

The `#trailing` slot adds something to the end of the label line, `Slider` uses it for the
value readout.

## What it handles

- Label with the required marker, wired to the control through `input-id`.
- The message line: the error when there is one, otherwise the hint, with `role="alert"` on
  errors and a stable `message-id` for `aria-describedby`.
- Dimming when disabled.
- Sizes and fonts from the [forms config](/guide/configuration#form-tokens).

See [useField](/composables/use-field) for the other half.

<ApiTable name="FieldShell" />
