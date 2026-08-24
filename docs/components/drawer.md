<script setup>
import { ref } from 'vue';
const left = ref(false);
const right = ref(false);
const bottom = ref(false);
</script>

# Drawer

An edge drawer from any of the four sides, with drag-to-close, velocity dismissal and optional
edge-swipe to open.

<Demo title="Sides" contained v-slot="{ stage }">
  <div class="flex flex-wrap gap-2">
    <Button size="sm" @click="left = true">Left</Button>
    <Button size="sm" variant="secondary" @click="right = true">Right</Button>
    <Button size="sm" variant="secondary" @click="bottom = true">Bottom</Button>

    <Drawer v-model="left" side="left" size="70%" :teleport-to="stage">
      <div class="p-4 space-y-2">
        <Text variant="headline">Menu</Text>
        <Text variant="footnote" color="secondary">Drag the panel toward the edge to close.</Text>
      </div>
    </Drawer>
    <Drawer v-model="right" side="right" size="70%" :teleport-to="stage">
      <div class="p-4"><Text variant="headline">Filters</Text></div>
    </Drawer>
    <Drawer v-model="bottom" side="bottom" size="45%" :teleport-to="stage">
      <div class="p-4"><Text variant="headline">Details</Text></div>
    </Drawer>
  </div>
</Demo>

```vue
<Drawer v-model="open" side="left" size="85%">
  <Navigation />
</Drawer>
```

## Closing

Three ways, all configurable:

| Gesture | Prop |
| --- | --- |
| Drag the panel toward its edge | `enableDragToClose` |
| Tap the overlay | `dismissible` |
| Escape | `closeOnEscape` |

`closeThreshold` is the fraction of the panel that must be dragged away, and
`velocityThreshold` lets a fast flick close it before that, the same pairing the sheet uses.

## Edge swipe

`enableEdgeSwipe` opens the drawer by dragging in from the screen edge, with `edgeSwipeWidth`
setting how wide that active strip is.

```vue
<Drawer v-model="open" side="left" enable-edge-swipe :edge-swipe-width="24" />
```

<ApiTable name="Drawer" />
