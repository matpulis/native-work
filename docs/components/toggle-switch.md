<script setup>
import { ref } from 'vue';
const airplane = ref(false);
const wifi = ref(true);
const bluetooth = ref(true);
const stacked = ref(false);
const custom = ref(true);
</script>

# ToggleSwitch

The thumb is **draggable**, not just tappable: drag it and release past the halfway point and it
lands there. Tapping the row, clicking the label, Space and the arrow keys all work too.

<Demo title="Settings rows" :padded="false">
  <div class="divide-y divide-gray-800">
    <div class="p-4"><ToggleSwitch v-model="airplane" label="Airplane mode" /></div>
    <div class="p-4"><ToggleSwitch v-model="wifi" label="Wi-Fi" hint="Connected to Home" /></div>
    <div class="p-4"><ToggleSwitch v-model="bluetooth" label="Bluetooth" hint="2 devices connected" /></div>
  </div>
</Demo>

```vue
<ToggleSwitch v-model="wifi" label="Wi-Fi" hint="Connected to Home" />
```

The default layout is the settings row, label left, switch right. `layout="stacked"` puts the
switch under the label for narrow columns.

<Demo title="Layout, sizes, colors">
  <div class="space-y-4">
    <ToggleSwitch v-model="stacked" layout="stacked" label="Stacked layout" hint="Useful in a narrow column" />
    <ToggleSwitch v-model="wifi" size="sm" label="Small" />
    <ToggleSwitch v-model="wifi" size="lg" label="Large" />
    <ToggleSwitch v-model="custom" label="Custom colors" on-color="#f59e0b" off-color="#4b5563" />
    <ToggleSwitch :model-value="true" label="Disabled on" disabled />
  </div>
</Demo>

## In a form

```vue
<ToggleSwitch name="notifications" label="Product notifications" />
<ToggleSwitch name="terms" label="Accept the terms" required />
```

::: warning Must-accept switches
`required` cannot express "must be true", `false` is a legitimate boolean, not an empty value.
Use a schema:

```ts
z.object({ terms: z.literal(true, { message: 'You have to accept the terms' }) })
```
:::

<ApiTable name="ToggleSwitch" />
