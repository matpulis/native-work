# RouterTransition

Directional page transitions for `vue-router`, of the kind a native navigation stack gives you:
the new screen slides in, the old one parallaxes out behind it.

```vue
<!-- App.vue -->
<script setup lang="ts">
import { RouterTransition } from '@nativework/core';
</script>

<template>
  <div class="relative h-screen overflow-hidden">
    <RouterTransition />
  </div>
</template>
```

It replaces `<router-view>`, so the container needs `position: relative` and a definite height -
the outgoing page is positioned absolutely during the transition.

## Direction

Direction comes from [`useNavigation`](/composables/use-navigation) rather than from the route
table, so the same route can be entered from different directions:

```ts
const { to, back, presentScreen } = useNavigation();

to('details');            // slides in from the right
to('settings', 'up');     // slides up
presentScreen('compose'); // modal-style, from the bottom
back();                   // reverses whatever brought you here
```

`useNavigation` keeps its own stack, so `back()` picks the opposite direction automatically -
which is what makes a hardware back button on Android look like a swipe back.

## Requirements

- `vue-router@^4`, this is the one component that needs it.
- A relatively positioned container with a real height.
- Views that fill their container (`h-full`), not the viewport (`h-screen`), if you nest this
  inside a frame.

<ApiTable name="RouterTransition" />
