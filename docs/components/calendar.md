<script setup>
import { ref } from 'vue';
import { toISODate } from '@nativework/core';
const day = ref(toISODate(new Date()));
const range = ref(['', '']);
</script>

# Calendar

The month grid on its own, without the field or the sheet. [DatePicker](/components/date-picker)
is this plus a trigger, reach for `Calendar` when you are building your own surface.

<Demo title="Swipe sideways to change month" :narrow="false">
  <Calendar v-model="day" show-today />
</Demo>

```vue
<Calendar v-model="date" show-today />
<Calendar v-model="range" range />
```

## Interaction

- **Swipe** the grid left or right to page months, with a direction-aware slide.
- **Tap the title** for a month grid and a year strip, so a birthday is two taps away rather
  than two hundred.
- Always **six rows**, so the height never jumps between months.
- `min`, `max` and `disabledDate` block days from being picked or crossed.

## Range selection

<Demo title="Hold a day and drag" :narrow="false">
  <div class="space-y-3">
    <Calendar v-model="range" range />
    <Text variant="footnote" color="tertiary">[{{ range[0] || '-' }}, {{ range[1] || '-' }}]</Text>
  </div>
</Demo>

With `range`, holding a day and dragging sweeps a selection. Once set, tapping either end picks
it up so the next tap moves it; the ends swap if you cross over. The band between them is drawn
with the accent at 18%, rounded at the ends and at week boundaries.

<ApiTable name="Calendar" />
