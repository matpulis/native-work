<script setup>
import { ref } from 'vue';
const items = ref(['Midnight Reverie', 'Crimson Sky', 'Paper Boats', 'Velvet Static']);
let n = 0;
async function load() {
  await new Promise((r) => setTimeout(r, 1200));
  n += 1;
  items.value = [`Fresh track ${n}`, ...items.value].slice(0, 6);
}
</script>

# PullToRefresh

Drag down from the top of a scroller, release, and the spinner holds until your promise
settles.

<Demo title="Pull the list down" :narrow="false" :padded="false">
  <PullToRefresh :on-refresh="load" container-class="h-64 overflow-y-auto">
    <ul class="divide-y divide-gray-800">
      <li v-for="item in items" :key="item" class="p-3 text-white text-sm">{{ item }}</li>
    </ul>
  </PullToRefresh>
</Demo>

```vue
<PullToRefresh :on-refresh="load" container-class="h-full overflow-y-auto">
  <MyList />
</PullToRefresh>
```

## Three handler styles

```vue
<!-- await a promise -->
<PullToRefresh :on-refresh="load" />

<!-- or call done(), for callback APIs -->
<PullToRefresh :on-refresh="(done) => fetchThings(done)" />

<!-- or drive it from your own state -->
<PullToRefresh v-model:refreshing="isLoading" />
```

Which one runs is decided by the handler's arity: declare a `done` parameter and it owns
completion, otherwise the returned promise does.

## Behaviour

- **Damping** is asymptotic, easing toward `maxPull` instead of stopping dead.
- **A haptic tick** when the pull passes the threshold and arms.
- **`minDuration`** keeps the spinner up briefly even if the request returns instantly, so a
  fast refresh does not flash.
- **`timeout`** is a safety net for a handler that never settles.
- **`edge="bottom"`** mirrors the whole gesture into pull-up-to-load-more.
- **`mode="overlay"`** floats the indicator over a stationary list instead of pushing it down.

## The scroller

The component walks up to the nearest scrollable ancestor, give it one, either through
`container-class` or by placing it inside a scrolling screen. It claims
`overscroll-behavior-y: contain` on mount rather than at gesture start, because by the time a
pull begins the browser may already own the gesture.

## Custom indicator

```vue
<PullToRefresh :on-refresh="load">
  <template #indicator="{ progress, armed, refreshing }">
    <MySpinner :progress="progress" :active="armed || refreshing" />
  </template>
  <MyList />
</PullToRefresh>
```

<ApiTable name="PullToRefresh" />
