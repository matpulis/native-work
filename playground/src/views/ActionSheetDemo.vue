<script setup lang="ts">
import { ref } from 'vue';
import { ActionSheet, Button, useNavigation } from '@nativework/core';
import { ChevronLeft } from 'lucide-vue-next';

const { back } = useNavigation();

const showFullSheet = ref(false);
const showContentSheet = ref(false);
const showCustomSheet = ref(false);
const showNoOverlaySheet = ref(false);
const showNonDismissableSheet = ref(false);
const showSnapPointsSheet = ref(false);
const showHandleOnlySheet = ref(false);
const currentSnapPoint = ref(0);
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Action Sheet</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Basic Modes</h2>
        <p class="text-gray-500 text-sm">
          Swipe down to dismiss, or swipe fast to close immediately.
        </p>

        <div class="space-y-3">
          <Button class="w-full" @click="showFullSheet = true"> Full Height (80vh) </Button>

          <Button class="w-full" variant="secondary" @click="showContentSheet = true">
            Content Height
          </Button>

          <Button class="w-full" variant="outline" @click="showCustomSheet = true">
            Custom Height (60vh)
          </Button>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Advanced Options</h2>

        <div class="space-y-3">
          <Button class="w-full" variant="secondary" @click="showNoOverlaySheet = true">
            No Overlay
          </Button>

          <Button class="w-full" variant="secondary" @click="showNonDismissableSheet = true">
            Non-Dismissable
          </Button>

          <Button class="w-full" variant="secondary" @click="showSnapPointsSheet = true">
            Snap Points (25%, 50%, 80%)
          </Button>

          <Button class="w-full" variant="secondary" @click="showHandleOnlySheet = true">
            Handle Only Drag
          </Button>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>

        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre
            class="text-sm text-gray-300"
          ><code>import ActionSheet from '@/components/ui/ActionSheet.vue'

const showSheet = ref(false)

&lt;ActionSheet
  v-model="showSheet"
  mode="full"
  :show-overlay="true"
  :dismissible="true"
  :snap-points="[25, 50, 80]"
  :initial-snap-point="1"
  @snap="onSnap"
&gt;
  &lt;div class="p-4"&gt;Content&lt;/div&gt;
&lt;/ActionSheet&gt;</code></pre>
        </div>
      </section>

      <section class="space-y-4 pb-8">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Features</h2>

        <ul class="space-y-2 text-gray-300 text-sm">
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Native swipe-to-dismiss gesture</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Velocity-based fast dismiss</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Snap points (percentages of viewport)</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Optional overlay (backdrop)</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Non-dismissable mode</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Custom max height via Tailwind</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Scroll-aware (only dismisses at top)</span>
          </li>
        </ul>
      </section>
    </div>

    <!-- Full Height Sheet -->
    <ActionSheet v-model="showFullSheet" mode="full">
      <div class="p-4 space-y-4">
        <h3 class="text-lg font-semibold text-white">Full Height Sheet</h3>
        <p class="text-gray-400">This sheet takes up 80% of the viewport height.</p>
        <div class="space-y-2">
          <div v-for="i in 20" :key="i" class="p-3 bg-gray-800 rounded-lg">
            <p class="text-gray-300">Item {{ i }}</p>
          </div>
        </div>
      </div>
    </ActionSheet>

    <!-- Content Height Sheet -->
    <ActionSheet v-model="showContentSheet" mode="content">
      <div class="p-4 pb-8 space-y-4">
        <h3 class="text-lg font-semibold text-white">Content Height Sheet</h3>
        <p class="text-gray-400">This sheet only takes up as much space as its content needs.</p>
        <div class="flex gap-2">
          <Button class="flex-1" @click="showContentSheet = false">Cancel</Button>
          <Button class="flex-1" variant="secondary" @click="showContentSheet = false"
            >Confirm</Button
          >
        </div>
      </div>
    </ActionSheet>

    <!-- Custom Height Sheet -->
    <ActionSheet v-model="showCustomSheet" mode="full" max-height-class="max-h-[60vh]">
      <div class="p-4 space-y-4">
        <h3 class="text-lg font-semibold text-white">Custom Height (60vh)</h3>
        <p class="text-gray-400">Uses maxHeightClass prop for custom height.</p>
        <div class="space-y-2">
          <div v-for="i in 10" :key="i" class="p-3 bg-gray-800 rounded-lg">
            <p class="text-gray-300">Item {{ i }}</p>
          </div>
        </div>
      </div>
    </ActionSheet>

    <!-- No Overlay Sheet -->
    <ActionSheet v-model="showNoOverlaySheet" mode="content" :show-overlay="false">
      <div class="p-4 pb-8 space-y-4">
        <h3 class="text-lg font-semibold text-white">No Overlay</h3>
        <p class="text-gray-400">
          This sheet has no backdrop overlay. You can still interact with the page behind it.
        </p>
        <Button class="w-full" @click="showNoOverlaySheet = false">Close</Button>
      </div>
    </ActionSheet>

    <!-- Non-Dismissable Sheet -->
    <ActionSheet v-model="showNonDismissableSheet" mode="content" :dismissible="false">
      <div class="p-4 pb-8 space-y-4">
        <h3 class="text-lg font-semibold text-white">Non-Dismissable</h3>
        <p class="text-gray-400">
          This sheet cannot be dismissed by swiping or tapping the backdrop. You must use a button.
        </p>
        <Button class="w-full" @click="showNonDismissableSheet = false">Close Sheet</Button>
      </div>
    </ActionSheet>

    <!-- Snap Points Sheet -->
    <ActionSheet
      v-model="showSnapPointsSheet"
      mode="full"
      :snap-points="[25, 50, 80]"
      :initial-snap-point="1"
      @snap="currentSnapPoint = $event"
    >
      <div class="p-4 space-y-4">
        <h3 class="text-lg font-semibold text-white">Snap Points</h3>
        <p class="text-gray-400">
          Current snap point: {{ currentSnapPoint }} ({{ [25, 50, 80][currentSnapPoint] }}vh)
        </p>
        <p class="text-gray-500 text-sm">
          Drag up or down to snap between 25%, 50%, and 80% of viewport height.
        </p>
        <div class="space-y-2">
          <div v-for="i in 15" :key="i" class="p-3 bg-gray-800 rounded-lg">
            <p class="text-gray-300">Item {{ i }}</p>
          </div>
        </div>
      </div>
    </ActionSheet>

    <!-- Handle Only Sheet -->
    <ActionSheet
      v-model="showHandleOnlySheet"
      :snap-points="[25, 50, 80]"
      mode="full"
      :handle-only="true"
    >
      <div class="p-4 space-y-4">
        <h3 class="text-lg font-semibold text-white">Handle Only</h3>
        <p class="text-gray-400">
          You can only drag this sheet by the handle at the top. Swiping on the content won't move
          the sheet.
        </p>
        <div class="space-y-2">
          <div v-for="i in 15" :key="i" class="p-3 bg-gray-800 rounded-lg">
            <p class="text-gray-300">Item {{ i }}</p>
          </div>
        </div>
      </div>
    </ActionSheet>
  </div>
</template>
