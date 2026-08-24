<script setup>
import { ref } from 'vue';
const tracks = ref([
  { id: 1, title: 'Lost in the Echo', artist: 'Aurora Hills' },
  { id: 2, title: 'Midnight Reverie', artist: 'Cassia Vale' },
  { id: 3, title: 'Crimson Sky', artist: 'Tidal Bloom' },
  { id: 4, title: 'Paper Boats', artist: 'Indigo Shore' },
  { id: 5, title: 'Velvet Static', artist: 'Cassia Vale' },
]);
const pinned = ref([
  { id: 1, label: 'Pinned to top', locked: true },
  { id: 2, label: 'Movable A' },
  { id: 3, label: 'Movable B' },
  { id: 4, label: 'Movable C' },
  { id: 5, label: 'Pinned to bottom', locked: true },
]);
</script>

# Reorder

Press and hold a row, then drag. The other items animate out of the way, the list auto-scrolls
at the edges, and the whole thing is operable from the keyboard.

<Demo title="Hold a row, then drag" :narrow="false">
  <Reorder
    v-model="tracks"
    item-key="id"
    item-class="bg-gray-900 border border-gray-800 rounded-xl mb-2 overflow-hidden outline-none"
    placeholder-class="rounded-xl border-2 border-dashed border-indigo-400/40 bg-indigo-400/5"
    :item-label="(t) => t.title"
  >
    <template #default="{ item }">
      <div class="flex items-center gap-3 p-3">
        <div class="w-9 h-9 rounded-lg bg-indigo-500/20 shrink-0" />
        <div class="min-w-0">
          <p class="text-white text-sm font-medium truncate">{{ item.title }}</p>
          <p class="text-gray-400 text-xs truncate">{{ item.artist }}</p>
        </div>
      </div>
    </template>
  </Reorder>
</Demo>

```vue
<Reorder v-model="tracks" item-key="id" item-class="row">
  <template #default="{ item }">
    <TrackRow :track="item" />
  </template>
</Reorder>
```

## Keyboard

Tab to a row, **Space** to pick it up, **arrows** to move it, **Space** to drop, **Escape** to
cancel. Moves are announced through a live region, so a screen reader hears
"Moved Crimson Sky to position 3 of 5". Set `item-label` to control what it says.

## Handles

`handle-only` restricts dragging to an element marked `data-reorder-handle`, so the rest of the
row stays tappable and scrollable:

```vue
<Reorder v-model="items" handle-only>
  <template #default="{ item }">
    <div class="row">
      {{ item.label }}
      <button data-reorder-handle><GripVertical /></button>
    </div>
  </template>
</Reorder>
```

## Pinned items

`disabledItem` (a predicate) or `disabledIndices` mark rows that cannot be picked up **or
crossed**, the movable range is bounded by the nearest pinned neighbours, so a pinned first and
last row really do stay put.

<Demo title="First and last rows are pinned" :narrow="false">
  <Reorder
    v-model="pinned"
    item-key="id"
    :disabled-item="(item) => !!item.locked"
    item-class="bg-gray-900 border border-gray-800 rounded-xl mb-2 outline-none"
    active-class="ring-2 ring-blue-500/50"
  >
    <template #default="{ item, disabled }">
      <div class="p-3" :class="disabled ? 'opacity-60' : ''">
        <p class="text-white text-sm">{{ item.label }}</p>
      </div>
    </template>
  </Reorder>
</Demo>

## Other behaviour

- **Auto-scroll** near the edges of the nearest scrollable ancestor, with the scroll delta folded
  into the drag so the item stays under your finger.
- **`axis="x"`** for horizontal strips, pair it with a flex `container-class`.
- **`beforeReorder`** can veto a drop, sync or async; the item snaps back on `false`.
- **Events**: `start`, `target-change` (each time the drop position changes), `reorder`,
  `cancel`, `end`.

<ApiTable name="Reorder" />
