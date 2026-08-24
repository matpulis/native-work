<script setup>
import { ref } from 'vue';
import { z } from 'zod';

const notes = ref('Type a few lines and watch the field grow until it reaches maxRows, then scroll inside itself.');
const bio = ref('');
const fixed = ref('');
const feedback = ref('');
const feedbackSchema = z.string().min(20, 'Tell us a little more (20 characters minimum)');
</script>

# TextArea

Multiline input that grows with its content, sharing the validation, config and states of every
other control.

<Demo title="Auto-growing">
  <div class="space-y-4">
    <TextArea v-model="notes" label="Notes" :rows="2" :max-rows="6" />
    <TextArea v-model="bio" label="Short bio" placeholder="What do you work on?" :maxlength="160" counter />
  </div>
</Demo>

```vue
<TextArea v-model="bio" label="Short bio" :maxlength="160" counter />
<TextArea v-model="notes" :rows="2" :max-rows="6" />
```

`rows` is the starting height and `maxRows` the ceiling, past that it scrolls rather than
pushing the rest of the screen down.

## Fixed height

<Demo title="auto-grow off">
  <TextArea v-model="fixed" label="Fixed at 4 rows" :rows="4" :auto-grow="false" resize="vertical" placeholder="Drag the corner" />
</Demo>

```vue
<TextArea :rows="4" :auto-grow="false" resize="vertical" />
```

## Validation

<Demo title="Blur with fewer than 20 characters">
  <TextArea v-model="feedback" label="Feedback" :schema="feedbackSchema" placeholder="At least 20 characters" :maxlength="400" counter />
</Demo>

<ApiTable name="TextArea" />
