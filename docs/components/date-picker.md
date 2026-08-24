<script setup>
import { ref } from 'vue';
import { toISODate } from '@nativework/core';
const birthday = ref('');
const stay = ref(['', '']);
const inline = ref(toISODate(new Date()));
const today = toISODate(new Date());
</script>

# DatePicker

A calendar in a bottom sheet, or inline. Values are plain `"YYYY-MM-DD"` strings in **local
time**, never `Date` objects, and never `toISOString()`, which shifts the date across midnight
for anyone east or west of UTC.

<Demo title="Tap to open the sheet" contained v-slot="{ stage }">
  <div class="space-y-4">
    <DatePicker v-model="birthday" label="Date of birth" :max="today" :teleport-to="stage" hint="Future dates blocked by :max" />
    <Text variant="footnote" color="tertiary">value: "{{ birthday }}"</Text>
  </div>
</Demo>

```vue
<DatePicker v-model="date" label="Date" />          <!-- "2026-08-23" -->
<DatePicker name="startsAt" :min="today" required />
```

## Range

`range` turns the value into a `[start, end]` tuple. **Hold a day and drag** to sweep a range;
once it is set, tap either end to pick it up and tap a new day to move it, the ends swap if you
cross over. A plain tap starts a fresh range.

<Demo title="Hold and drag, or tap the two ends" contained v-slot="{ stage }">
  <div class="space-y-4">
    <DatePicker v-model="stay" range label="Stay" :min="today" :teleport-to="stage" />
    <Text variant="footnote" color="tertiary">
      [{{ stay[0] || '-' }}, {{ stay[1] || '-' }}]
    </Text>
  </div>
</Demo>

```vue
<DatePicker v-model="stay" range />   <!-- ["2026-08-23", "2026-08-30"] -->
```

## Inline

`presentation="inline"` drops the trigger and the sheet, rendering the calendar in place.

<Demo title="presentation=&quot;inline&quot;" :narrow="false">
  <DatePicker v-model="inline" presentation="inline" show-today />
</Demo>

## Constraints and formatting

```vue
<DatePicker
  :min="today"
  :max="endOfYear"
  :disabled-date="(d) => d.getDay() === 0"   <!-- Sundays closed -->
  :week-start="1"
  locale="en-GB"
  :display-format="{ dateStyle: 'medium' }"
  clearable
  show-today
/>
```

Disabled days cannot be picked or crossed, but a range may span them, which is what you want
for "weekends closed" on a multi-night booking.

Nothing commits until **Done**: the sheet edits a draft, and Cancel or a drag-dismiss discards
it.

<ApiTable name="DatePicker" />
