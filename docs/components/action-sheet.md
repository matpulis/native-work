<script setup>
import { ref } from 'vue';
const open = ref(false);
const snap = ref(false);
</script>

# ActionSheet

A bottom sheet you can drag: flick it down to dismiss, or let it settle on a snap point. The
drag reads velocity, so a fast flick dismisses even before the distance threshold.

<Demo title="Content-height sheet" contained v-slot="{ stage }">
  <div>
    <Button @click="open = true">Open sheet</Button>
    <ActionSheet v-model="open" mode="content" :teleport-to="stage">
      <div class="px-4 pb-6 space-y-2">
        <Text variant="headline" align="center" class="block py-2">Share</Text>
        <Button full-width variant="secondary">Copy link</Button>
        <Button full-width variant="secondary">Send a message</Button>
        <Button full-width variant="ghost" @click="open = false">Cancel</Button>
      </div>
    </ActionSheet>
  </div>
</Demo>

```vue
<ActionSheet v-model="open" mode="content">
  <div class="p-4">...</div>
</ActionSheet>
```

## Modes and snap points

`mode="content"` sizes to the content; `mode="full"` gives a tall sheet capped by
`maxHeightClass`. With `snapPoints` the sheet settles on the nearest one instead of only being
open or closed.

<Demo title="snap-points" contained v-slot="{ stage }">
  <div>
    <Button variant="secondary" @click="snap = true">Open with snap points</Button>
    <ActionSheet v-model="snap" :snap-points="[0.4, 0.9]" :teleport-to="stage" @snap="() => {}">
      <div class="p-4 space-y-2">
        <Text variant="headline">Drag me</Text>
        <Text variant="footnote" color="secondary">
          Release between the points and the sheet settles on the nearer one.
        </Text>
      </div>
    </ActionSheet>
  </div>
</Demo>

## Dragging

By default the whole sheet is draggable. `handle-only` limits dragging to the grab handle, which
is what you want when the sheet contains its own scrollable content, otherwise a scroll gesture
and a dismiss gesture compete.

```vue
<ActionSheet v-model="open" handle-only>
  <ScrollableList />
</ActionSheet>
```

That is exactly how the [pickers](/components/date-picker) present their calendar and wheels.

::: tip Sizing
Heights are percentages of the portal container rather than viewport units, so a sheet inside a
[contained portal](/guide/portals) is sized against that container.
:::

<ApiTable name="ActionSheet" />
