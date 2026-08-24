<script setup>
import { ref } from 'vue';
const sms = ref('');
const door = ref('1234');
const licence = ref('');
const last = ref('');
</script>

# PinInput

Grouped codes, SMS verification, door codes, licence keys, with the cells drawn on top of a
single real input.

<Demo title="Grouping is just cell counts">
  <div class="space-y-5">
    <PinInput v-model="sms" label="Verification code" :groups="[3, 3]" hint="Numeric, split 3-3" @complete="(v) => (last = v)" />
    <PinInput v-model="door" label="Door code" :groups="[2, 2, 2]" separator="·" mask hint="Masked, split 2-2-2" />
    <PinInput v-model="licence" label="Licence key" :groups="[4, 4, 4]" mode="alphanumeric" size="sm" placeholder="○" />
  </div>
</Demo>

```vue
<PinInput v-model="code" :groups="[3, 3]" />                       <!-- ___-___ -->
<PinInput v-model="code" :groups="[2, 2, 2]" separator="·" mask /> <!-- __·__·__ -->
<PinInput v-model="key"  :groups="[4, 4, 4]" mode="alphanumeric" />
<PinInput v-model="pin"  :length="4" separator="" />               <!-- plain gap -->
```

`groups` defines the layout and the total; `length` covers the simple ungrouped case.

## Why one input, not many

Separate inputs per cell fight over focus, break paste, and defeat SMS autofill. Instead a
single transparent input sits behind the cells holding focus and the caret, so:

- **Paste** works natively.
- **`autocomplete="one-time-code"`** lets iOS and Android fill the whole code.
- The keyboard never flickers, and `16px` type on the input stops iOS zooming on focus.
- The caret is pinned to the end, so there is no confusing mid-code cursor.

## Character sets

`mode` is `numeric`, `alpha` or `alphanumeric`; `allow` takes a `RegExp` to override entirely.
Rejected characters are filtered on input, and letters are upper-cased unless
`:uppercase="false"`.

```vue
<PinInput v-model="hex" :allow="/[A-F0-9]/" :groups="[2, 2, 2]" />
```

## Fitting

Twelve cells do not fit a phone at full size. Rather than wrapping, which strands separators at
the start of a line, the control measures itself and gives up space in the order that costs
least: **gaps first, then cell width**, down to `minCellWidth`. Font size and corner radius
scale with the cell.

## Events

`complete` fires with the value when the last cell fills, with a haptic tick, useful for
auto-submitting a verification form:

```vue
<PinInput name="code" :groups="[3, 3]" required @complete="form.handleSubmit()" />
```

<ApiTable name="PinInput" />
