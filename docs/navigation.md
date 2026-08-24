# Navigation Guide

This guide covers the native-like navigation system with smooth parallax transitions.

## Architecture

The navigation system consists of three main parts:

1. **`RouterTransition`** - Component that wraps `<router-view>` with animated transitions
2. **`useNavigation`** - Composable for programmatic navigation with direction control
3. **`useNativeTransition`** - Low-level composable for transition state management

## Quick Start

### 1. Setup in App.vue

```vue
<script setup lang="ts">
import RouterTransition from './components/RouterTransition.vue'
</script>

<template>
  <div class="app-container">
    <RouterTransition />
  </div>
</template>
```

### 2. Use Navigation in Components

```ts
import { useNavigation } from '@/composables/useNavigation'

const { to, back, presentScreen, dismissScreen } = useNavigation()
```

## API Reference

### `to(name, direction?)`

Navigate to a named route with an optional transition direction.

```ts
// Default direction (slides from right)
to('settings')

// Custom directions
to('profile', 'right')  // Slides in from right
to('profile', 'left')   // Slides in from left
to('profile', 'up')     // Slides in from bottom
to('profile', 'down')   // Slides in from top
to('profile', 'fade')   // Crossfade
```

### `back(direction?)`

Navigate back with automatic direction reversal.

```ts
// Auto-reverses the previous transition direction
back()

// Override with custom direction
back('down')
```

### `presentScreen(name)`

Present a screen with a slide-up animation (like iOS modal sheets).

```ts
presentScreen('create-post')
```

### `dismissScreen()`

Dismiss the current screen with a slide-down animation.

```ts
dismissScreen()
```

### `reset(name?)`

Reset the navigation stack to a specific route with a fade transition.

```ts
// Reset to home
reset()

// Reset to specific route
reset('onboarding')
```

### `replace(name, direction?)`

Replace the current route without adding to history.

```ts
replace('dashboard')
replace('dashboard', 'fade')
```

### `canGoBack`

Computed boolean indicating if back navigation is possible.

```vue
<template>
  <Button v-if="canGoBack" @click="back()">Back</Button>
</template>

<script setup>
const { back, canGoBack } = useNavigation()
</script>
```

## Transition Directions

| Direction | Enter Animation | Leave Animation |
|-----------|-----------------|-----------------|
| `right`   | Slides in from right | Previous screen fades left |
| `left`    | Slides in from left | Previous screen fades right |
| `down`    | Slides in from bottom | Previous screen fades up |
| `up`      | Slides out to bottom | New screen fades in |
| `fade`    | Crossfade | Crossfade |

## Common Patterns

### Standard Navigation Flow

```ts
// Forward navigation (new screen slides in from right)
to('details')

// Back navigation (auto-reverses direction)
back()
```

### Modal-Style Screens

```ts
// Present (slides up from bottom)
presentScreen('create')

// Dismiss (slides down)
dismissScreen()
```

### Tab Navigation

```ts
// Use fade for tab switches
to('tab-home', 'fade')
to('tab-search', 'fade')
```

### Authentication Flow

```ts
// After login, reset stack to prevent back to login
reset('dashboard')
```

## Example Component

```vue
<script setup lang="ts">
import { useNavigation } from '@/composables/useNavigation'
import Button from '@/components/Button.vue'
import { ChevronLeft } from 'lucide-vue-next'

const { back, to, canGoBack } = useNavigation()
</script>

<template>
  <div class="min-h-screen">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button v-if="canGoBack" variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Page Title</h1>
      </div>
    </header>

    <div class="p-4">
      <Button @click="to('next-page')">
        Go to Next Page
      </Button>
    </div>
  </div>
</template>
```

## Adding New Routes

Routes are defined in `src/router/index.ts`:

```ts
import { createRouter, createMemoryHistory } from 'vue-router'
import MyView from '../views/MyView.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    {
      path: '/my-route',
      name: 'my-route',
      component: MyView,
    },
  ],
})
```

Then navigate using the route name:

```ts
to('my-route')
```

## RouterTransition Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `duration` | `number` | `400` | Transition duration in milliseconds |
| `background` | `string` | `#030712` | Background color during transitions |

```vue
<RouterTransition :duration="300" background="#000" />
```

## Customizing Transitions

### Change Duration Globally

```ts
import { useNativeTransition } from '@/composables/useNativeTransition'

const { setDuration } = useNativeTransition()
setDuration(300)
```

### Change Duration for Single Navigation

```ts
import { useNativeTransition } from '@/composables/useNativeTransition'

const { setTransition } = useNativeTransition()
const { to } = useNavigation()

setTransition({ duration: 600 })
to('slow-transition-page')
```
