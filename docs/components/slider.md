<script setup>
import { ref } from 'vue';
const volume = ref(35);
const price = ref([120, 340]);
const quality = ref(2);
const temperature = ref(0.35);
</script>

# Slider

One thumb or two, step or mark snapping, and a format function for the readout.

<Demo title="Single value">
  <Slider v-model="volume" label="Volume" show-value :format-value="(v) => `${v}%`" />
</Demo>

```vue
<Slider v-model="volume" label="Volume" show-value :format-value="(v) => `${v}%`" />
```

## Range

`range` turns `modelValue` into a `[from, to]` tuple. The thumbs push against each other rather
than crossing, honouring `minRange`.

<Demo title="Kept $50 apart">
  <Slider
    v-model="price"
    range
    label="Price"
    :min="0"
    :max="500"
    :step="10"
    :min-range="50"
    show-value
    :format-value="(v) => `$${v}`"
  />
</Demo>

```vue
<Slider v-model="price" range :min="0" :max="500" :step="10" :min-range="50" />
```

## Marks

<Demo title="snap-to-marks with labels">
  <div class="space-y-6">
    <Slider
      v-model="quality"
      label="Export quality"
      :min="0"
      :max="3"
      :step="1"
      snap-to-marks
      show-mark-labels
      tooltip="never"
      :marks="[
        { value: 0, label: 'Draft' },
        { value: 1, label: 'Good' },
        { value: 2, label: 'High' },
        { value: 3, label: 'Max' },
      ]"
    />
    <Slider
      v-model="temperature"
      label="Temperature"
      :min="0"
      :max="1"
      :step="0.05"
      show-value
      tooltip="always"
      fill-color="#f59e0b"
      :format-value="(v) => v.toFixed(2)"
    />
  </div>
</Demo>

## Behaviour

- Pressing anywhere on the track **jumps there and grabs the nearer thumb**, so press-and-drag
  is one gesture.
- Values are quantized to `step` and rounded to the step's decimal places, so `0.05` steps do
  not drift into `0.35000000000000003`.
- **Keyboard**: arrows step, PageUp/PageDown move ten steps, Home/End go to the ends. Each thumb
  is a `role="slider"`, and in range mode each thumb's min and max are bounded by its sibling.
- `change` fires once on release; `update:modelValue` fires continuously.
- Releasing counts as blur, so it validates on the same schedule as every other field.

<ApiTable name="Slider" />
