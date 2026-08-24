<script setup>
import { ref } from 'vue';
const basic = ref(false);
const destructive = ref(false);
const async_ = ref(false);
const result = ref('');

async function publish() {
  await new Promise((r) => setTimeout(r, 1200));
  result.value = 'published';
}
</script>

# DialogConfirm

A confirm dialog with tones, icons, stacked or row actions, and async confirmation.

<Demo title="Tones" contained v-slot="{ stage }">
  <div class="flex flex-wrap gap-2">
    <Button size="sm" @click="basic = true">Default</Button>
    <Button size="sm" variant="destructive" @click="destructive = true">Destructive</Button>
    <DialogConfirm
      v-model="basic"
      :teleport-to="stage"
      title="Discard changes?"
      message="Your edits since the last save will be lost."
      confirm-label="Continue"
      @confirm="result = 'confirmed'"
      @cancel="result = 'cancelled'"
    />
    <DialogConfirm
      v-model="destructive"
      :teleport-to="stage"
      tone="destructive"
      title="Delete note?"
      message="This cannot be undone."
      confirm-label="Delete"
      actions="stacked"
      @confirm="result = 'deleted'"
    />
  </div>
</Demo>

```vue
<DialogConfirm
  v-model="open"
  tone="destructive"     <!-- default | destructive | warning | success -->
  actions="stacked"      <!-- row (default) | stacked -->
  title="Delete note?"
  message="This cannot be undone."
  confirm-label="Delete"
  @confirm="remove"
/>
```

Tone drives the icon, the accent and the confirm button. Pass your own `icon`, or `:icon="false"`
to drop it.

## Async confirmation

`on-confirm` may return a promise. The confirm button spins until it settles, then closes, and
**stays open if the promise rejects**, so the failure can be surfaced in place.

<Demo title="Takes 1.2s to resolve" contained v-slot="{ stage }">
  <div>
    <Button size="sm" @click="async_ = true">Publish note</Button>
    <DialogConfirm
      v-model="async_"
      :teleport-to="stage"
      tone="success"
      title="Publish this note?"
      message="The confirm button waits for the request."
      confirm-label="Publish"
      :on-confirm="publish"
    />
    <Text v-if="result" variant="footnote" color="tertiary" class="block mt-3">last: {{ result }}</Text>
  </div>
</Demo>

```vue
<DialogConfirm v-model="open" :on-confirm="async () => { await api.publish() }" />
```

## Acknowledgement only

`:show-cancel="false"` turns it into an alert with a single button.

::: tip Without a template
`useDialog().confirm()` raises the same dialog from code and resolves a boolean, see
[useDialog](/composables/use-dialog).
:::

<ApiTable name="DialogConfirm" />
