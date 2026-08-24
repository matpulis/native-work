<script setup>
import { ref } from 'vue';
import { toISODate } from '@nativework/core';
const meeting = ref('');
const today = toISODate(new Date());
</script>

# DateTimePicker

Date and time in one sheet, as two tabs rather than one long scroll, so the sheet stays
thumb-sized. Picking a date advances to the time tab automatically.

<Demo title="Weekends disabled, 15 minute steps" contained v-slot="{ stage }">
  <div class="space-y-4">
    <DateTimePicker
      v-model="meeting"
      label="Meeting"
      :min="today"
      :disabled-date="(d) => d.getDay() === 0 || d.getDay() === 6"
      :minute-step="15"
      :teleport-to="stage"
    />
    <Text variant="footnote" color="tertiary">value: "{{ meeting }}"</Text>
  </div>
</Demo>

```vue
<DateTimePicker v-model="when" />   <!-- "2026-08-23T07:30" -->
```

The value is a local-time `"YYYY-MM-DDTHH:mm"` string, no timezone, no `Date`, so it survives
JSON and validates with `z.string()`.

Every option from [DatePicker](/components/date-picker) and [TimePicker](/components/time-picker)
applies here: `min`, `max`, `disabledDate`, `weekStart`, `minuteStep`, `use24Hour`, `locale`,
`presentation` and `displayFormat`.

<ApiTable name="DateTimePicker" />
