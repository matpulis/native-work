<script setup>
import { ref } from 'vue';
import { z } from 'zod';
const open = ref(false);
const multiline = ref(false);
const nickname = ref('Ada');
const nicknameSchema = z.string().min(2, 'At least 2 characters').max(16, 'Keep it under 16 characters');
</script>

# DialogPrompt

A field in a dialog, validated by the same Zod schemas the rest of the form kit uses. Enter
confirms.

<Demo title="Validated prompt" contained v-slot="{ stage }">
  <div>
    <Button size="sm" @click="open = true">Set a nickname</Button>
    <DialogPrompt
      v-model="open"
      :teleport-to="stage"
      title="Set a nickname"
      message="Shown next to your comments."
      label="Nickname"
      :value="nickname"
      :schema="nicknameSchema"
      placeholder="2-16 characters"
      confirm-label="Save"
      @confirm="(value) => (nickname = value)"
    />
    <Text variant="footnote" color="tertiary" class="block mt-3">nickname: "{{ nickname }}"</Text>
  </div>
</Demo>

```vue
<DialogPrompt
  v-model="open"
  title="Set a nickname"
  label="Nickname"
  :value="nickname"
  :schema="z.string().min(2).max(16)"
  @confirm="(value) => (nickname = value)"
/>
```

The dialog keeps its own draft: it starts from `value` each time it opens, and only emits on
confirm. Cancelling leaves your state untouched.

## Multiline

<Demo title="multiline" contained v-slot="{ stage }">
  <div>
    <Button size="sm" variant="secondary" @click="multiline = true">Add a note</Button>
    <DialogPrompt
      v-model="multiline"
      :teleport-to="stage"
      title="Add a note"
      label="Note"
      multiline
      :maxlength="200"
      placeholder="What happened?"
    />
  </div>
</Demo>

```vue
<DialogPrompt v-model="open" label="Note" multiline :maxlength="200" />
```

Validation runs on confirm; an invalid value keeps the dialog open with the message under the
field. `required` covers the empty case without a schema.

<ApiTable name="DialogPrompt" />
