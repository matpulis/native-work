<script setup>
import { ref } from 'vue';
const alarm = ref('07:30');
const inline = ref('09:15');
</script>

# TimePicker

A drum picker built on CSS scroll snapping, so the momentum and rubber-banding are the
platform's own rather than an approximation. Values are `"HH:mm"` in 24-hour form regardless of
how they are displayed.

<Demo title="Tap to open" contained v-slot="{ stage }">
  <div class="space-y-4">
    <TimePicker v-model="alarm" label="Alarm" :minute-step="5" :teleport-to="stage" hint="5 minute steps" />
    <Text variant="footnote" color="tertiary">value: "{{ alarm }}"</Text>
  </div>
</Demo>

```vue
<TimePicker v-model="time" label="Alarm" :minute-step="15" />   <!-- "07:30" -->
```

## Inline

<Demo title="presentation=&quot;inline&quot;" :narrow="false">
  <TimePicker v-model="inline" presentation="inline" />
</Demo>

## Clock format

`use24Hour` follows the locale by default, `Intl` is asked whether the locale's short time
format includes a meridiem, and can be forced either way:

```vue
<TimePicker v-model="time" :use24-hour="true" />
<TimePicker v-model="time" locale="en-GB" />
```

Each row crossed while spinning fires a haptic tick, rows are tappable for accessibility, and
the columns take arrow keys.

<ApiTable name="TimePicker" />
