<script setup>
import { ref } from 'vue';
import { z } from 'zod';

const name = ref('');
const email = ref('');
const password = ref('');
const handle = ref('');
const amount = ref('');
const handleSchema = z.string().min(3, 'At least 3 characters').regex(/^[a-z0-9_]+$/, 'Lowercase letters, numbers and underscores only');
</script>

# TextField

Single-line input, with prefix and suffix slots, clearing, password reveal and a character
counter. Like every control it takes a schema, binds to a form by `name`, and reads its size and
appearance from the [forms config](/guide/configuration#form-tokens).

<Demo title="Basics">
  <div class="space-y-4">
    <TextField v-model="name" label="Full name" placeholder="Ada Lovelace" clearable />
    <TextField v-model="email" label="Email" type="email" placeholder="ada@example.com" inputmode="email" required />
    <TextField v-model="password" label="Password" type="password" placeholder="At least 8 characters" revealable />
  </div>
</Demo>

```vue
<TextField v-model="name" label="Full name" clearable />
<TextField v-model="email" label="Email" type="email" inputmode="email" required />
<TextField v-model="password" label="Password" type="password" revealable />
```

## Validation

A schema on the field validates it against plain `v-model`, no form needed. Type two
characters and click away.

<Demo title="validate-on=&quot;input&quot;">
  <TextField v-model="handle" label="Handle" :schema="handleSchema" validate-on="input" placeholder="ada_lovelace" clearable />
</Demo>

```vue
<TextField
  v-model="handle"
  :schema="z.string().min(3).regex(/^[a-z0-9_]+$/)"
  validate-on="input"
/>
```

Inside a form, bind by name instead and let the form schema drive it:

```vue
<TextField name="email" label="Email" required />
```

## Variants and sizes

<Demo title="filled, outlined, plain">
  <div class="space-y-4">
    <TextField model-value="Filled" variant="filled" label="filled" />
    <TextField model-value="Outlined" variant="outlined" label="outlined" />
    <TextField model-value="Plain" variant="plain" label="plain" />
  </div>
</Demo>

<Demo title="sm, md, lg">
  <div class="space-y-4">
    <TextField model-value="Small" size="sm" label="sm" />
    <TextField model-value="Medium" size="md" label="md" />
    <TextField model-value="Large" size="lg" label="lg" />
  </div>
</Demo>

## Extras

<Demo title="Counter, number, states">
  <div class="space-y-4">
    <TextField model-value="Counted" label="Counter" :maxlength="24" counter />
    <TextField v-model="amount" type="number" label="Amount" inputmode="decimal" hint="type=number emits a number" />
    <TextField model-value="Read only" label="Readonly" readonly />
    <TextField model-value="Disabled" label="Disabled" disabled />
    <TextField model-value="" label="With an error" error="That address is already taken" />
  </div>
</Demo>

The `#prefix` and `#suffix` slots take any content, icons, currency symbols, units:

```vue
<TextField v-model="email" label="Email">
  <template #prefix><Mail :size="16" /></template>
</TextField>
```

::: tip Mobile keyboards
`inputmode` and `enterkeyhint` are passed straight through, and `type="number"` emits a real
number rather than a numeric string.
:::

<ApiTable name="TextField" />
