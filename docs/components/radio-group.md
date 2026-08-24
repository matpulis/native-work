<script setup>
import { ref } from 'vue';
const plan = ref('pro');
const theme = ref('system');
const shipping = ref('standard');

const plans = [
  { label: 'Free', value: 'free', hint: 'One project, community support' },
  { label: 'Pro', value: 'pro', hint: 'Unlimited projects, priority support' },
  { label: 'Team', value: 'team', hint: 'Seats, roles and shared billing' },
  { label: 'Enterprise', value: 'enterprise', hint: 'Contact sales', disabled: true },
];
</script>

# RadioGroup

Two looks, one behaviour: `list` renders full-width rows with a checkmark, the settings-app
pattern, and `dot` renders classic radio circles.

<Demo title="List variant">
  <RadioGroup v-model="plan" label="Plan" :options="plans" required />
</Demo>

```vue
<RadioGroup v-model="plan" label="Plan" :options="plans" required />
// plans: [{ label: 'Pro', value: 'pro', hint: 'Unlimited', disabled: false }]
```

## Dot variant, and writing the children yourself

<Demo title="dot, and horizontal">
  <div class="space-y-5">
    <RadioGroup v-model="shipping" label="Shipping" variant="dot">
      <Radio value="standard" label="Standard" hint="3-5 business days" />
      <Radio value="express" label="Express" hint="Next business day" />
      <Radio value="pickup" label="Collect in store" hint="Ready in an hour" />
    </RadioGroup>

    <RadioGroup v-model="theme" label="Theme" variant="dot" orientation="horizontal">
      <Radio value="light" label="Light" />
      <Radio value="dark" label="Dark" />
      <Radio value="system" label="System" />
    </RadioGroup>
  </div>
</Demo>

```vue
<RadioGroup v-model="theme" label="Theme" variant="dot" orientation="horizontal">
  <Radio value="light" label="Light" />
  <Radio value="dark" label="Dark" />
</RadioGroup>
```

## Keyboard

The group is a **single tab stop**: the checked option owns it, or the first enabled one if
nothing is checked. Arrow keys move between options and select as they go, matching native
radios. Disabled options are skipped.

<ApiTable name="RadioGroup" />

## Radio

<ApiTable name="Radio" />
