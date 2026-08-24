<script setup>
import { ref } from 'vue';
const open = ref(false);
const custom = ref(false);
</script>

# Dialog

The shell, with none of the opinions: backdrop, transition, focus trap, Escape, scroll lock and
the ARIA wiring. Everything inside is yours. For ready-made confirms and prompts see
[DialogConfirm](/components/dialog-confirm) and [DialogPrompt](/components/dialog-prompt).

<Demo title="A titled dialog" contained v-slot="{ stage }">
  <div>
    <Button @click="open = true">Open dialog</Button>
    <Dialog
      v-model="open"
      :teleport-to="stage"
      title="Sync complete"
      description="Everything on this device is up to date."
    >
      <template #footer="{ close }">
        <Button full-width @click="close">Done</Button>
      </template>
    </Dialog>
  </div>
</Demo>

```vue
<Dialog v-model="open" title="Sync complete" description="Everything is up to date.">
  <template #footer="{ close }">
    <Button full-width @click="close">Done</Button>
  </template>
</Dialog>
```

## Your own layout

The header is skipped entirely when neither `title` nor the `#title` slot is given, so a fully
custom dialog is just the default slot.

<Demo title="Slot content only" contained v-slot="{ stage }">
  <div>
    <Button variant="secondary" @click="custom = true">Open custom</Button>
    <Dialog v-model="custom" :teleport-to="stage" size="lg">
      <div class="flex flex-col items-center gap-3 py-2">
        <div class="w-16 h-16 rounded-2xl bg-linear-to-br from-rose-500/30 to-orange-500/30" />
        <Text variant="title3" align="center">Empty the bin?</Text>
        <Text variant="footnote" color="secondary" align="center">
          12 items will be removed permanently.
        </Text>
      </div>
      <template #footer="{ close }">
        <div class="flex gap-2">
          <Button variant="ghost" full-width @click="close">Keep</Button>
          <Button variant="destructive" full-width @click="custom = false">Empty bin</Button>
        </div>
      </template>
    </Dialog>
  </div>
</Demo>

## Behaviour

- **Focus** moves to `[data-autofocus]`, else the first control, else the panel. Tab cycles
  inside the dialog, and focus returns to the trigger on close.
- **Escape** closes unless `close-on-escape` is `false`; a backdrop click closes unless
  `dismissible` is `false`. Both emit `dismiss` before `close`.
- **Scroll** is locked on `<body>` while open.
- **Role** is `dialog`, or `alertdialog` when `tone="destructive"`, which interrupts a screen
  reader, appropriate for a destructive confirm.
- The panel **settles down** onto the screen from `enterScale` rather than growing from nothing.

## Sizes

`sm`, `md`, `lg` and `full`, from the [dialog config](/guide/configuration#dialog-tokens).

::: tip Inside a container
Dialogs teleport to `<body>`. To keep one inside a frame or preview, pass `teleport-to` or set
a [portal target](/guide/portals), as these demos do.
:::

<ApiTable name="Dialog" />
