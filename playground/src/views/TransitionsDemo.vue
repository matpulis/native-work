<script setup lang="ts">
import { ref } from 'vue'
import { Button, useNavigation, type TransitionDirection } from '@nativework/core';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Sparkles,
  ChevronLeft
} from 'lucide-vue-next'

const { back, to } = useNavigation()

// Demo state
const demoCount = ref(0)

// Navigation with different directions - go to demo target screen
const navigateWithDirection = (direction: TransitionDirection) => {
  demoCount.value++
  to('transitions-demo', direction)
}
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <!-- Header -->
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">3D Transitions</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <!-- Direction Controls -->
      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Transition Directions
        </h2>
        <p class="text-gray-500 text-sm">
          Tap a direction to see the 3D transition effect. Views stay mounted for instant back navigation.
        </p>

        <div class="grid grid-cols-3 gap-3 max-w-xs mx-auto">
          <!-- Top row -->
          <div></div>
          <Button
            variant="secondary"
            @click="navigateWithDirection('down')"
            class="aspect-square"
          >
            <ArrowUp :size="24" />
          </Button>
          <div></div>

          <!-- Middle row -->
          <Button
            variant="secondary"
            @click="navigateWithDirection('right')"
            class="aspect-square"
          >
            <ArrowLeft :size="24" />
          </Button>
          <Button
            variant="outline"
            @click="navigateWithDirection('fade')"
            class="aspect-square"
          >
            <Sparkles :size="24" />
          </Button>
          <Button
            variant="secondary"
            @click="navigateWithDirection('left')"
            class="aspect-square"
          >
            <ArrowRight :size="24" />
          </Button>

          <!-- Bottom row -->
          <div></div>
          <Button
            variant="secondary"
            @click="navigateWithDirection('up')"
            class="aspect-square"
          >
            <ArrowDown :size="24" />
          </Button>
          <div></div>
        </div>

        <p class="text-center text-gray-600 text-xs">
          Demo navigation count: {{ demoCount }}
        </p>
      </section>

      <!-- Usage Examples -->
      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Code Examples
        </h2>

        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre class="text-sm text-gray-300"><code>import { useNavigation } from '@/composables/useNavigation'

const { to, back, presentScreen, dismissScreen } = useNavigation()

// Basic navigation (slides from right)
to('route-name')

// Custom direction
to('route-name', 'up')
to('route-name', 'down')
to('route-name', 'left')
to('route-name', 'right')

// Screen-style (slides up)
presentScreen('screen-route')

// Dismiss screen (slides down)
dismissScreen()

// Go back with animation
back() // auto reverses direction
back('down') // custom direction</code></pre>
        </div>
      </section>

      <!-- Features List -->
      <section class="space-y-4 pb-8">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Features
        </h2>

        <ul class="space-y-2 text-gray-300 text-sm">
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Views stay mounted - no re-rendering on back navigation</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Real 3D transforms with perspective and rotation</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Four directional transitions + fade</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Configurable animation parameters</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Native iOS/Android-like feel</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Memory-based history (no URL changes)</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
