<script setup>
import { ref } from 'vue';
const time = ref('09:30');
</script>

# TimeWheel

The drum on its own. [TimePicker](/components/time-picker) is this plus a field and a sheet.

<Demo title="Spin a column" :narrow="false">
  <div class="space-y-3">
    <TimeWheel v-model="time" />
    <Text variant="footnote" color="tertiary" align="center" class="block">{{ time }}</Text>
  </div>
</Demo>

```vue
<TimeWheel v-model="time" :minute-step="5" :use24-hour="false" />
```

## How it works

Each column is a scroll container with `scroll-snap-type: y mandatory` and padding that centres
the first and last row. That means the momentum, deceleration and rubber-banding are the
browser's own, the behaviour a phone user already knows, rather than a physics approximation
in JavaScript.

The selection band sits behind the columns, rows fade toward the edges with a mask, and a
programmatic change scrolls the column rather than fighting the user's gesture.

<ApiTable name="TimeWheel" />
