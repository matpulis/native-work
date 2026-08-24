<script setup lang="ts">
import { ref } from 'vue';
import { Button, Drawer, useNavigation } from '@nativework/core';
import {
  ChevronLeft,
  Home,
  Settings,
  User,
  Bell,
  Mail,
  HelpCircle,
  LogOut,
} from 'lucide-vue-next';

const { back } = useNavigation();

const showLeft = ref(false);
const showRight = ref(false);
const showTop = ref(false);
const showBottom = ref(false);
const showSmall = ref(false);
const showFull = ref(false);
const showNoOverlay = ref(false);
const showNonDismissible = ref(false);
const showCustomStyle = ref(false);
const showEdgeSwipe = ref(false);

const navItems = [
  { icon: Home, label: 'Home' },
  { icon: User, label: 'Profile' },
  { icon: Bell, label: 'Notifications' },
  { icon: Mail, label: 'Messages' },
  { icon: Settings, label: 'Settings' },
  { icon: HelpCircle, label: 'Help' },
];
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Drawer</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Sides</h2>
        <p class="text-gray-500 text-sm">
          Drag the panel toward its edge to dismiss, or swipe fast to close.
        </p>

        <div class="grid grid-cols-2 gap-3">
          <Button @click="showLeft = true">From Left</Button>
          <Button @click="showRight = true">From Right</Button>
          <Button @click="showTop = true">From Top</Button>
          <Button @click="showBottom = true">From Bottom</Button>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Sizes</h2>
        <div class="space-y-3">
          <Button class="w-full" variant="secondary" @click="showSmall = true">
            Small (260px)
          </Button>
          <Button class="w-full" variant="secondary" @click="showFull = true">
            Full Width (100%)
          </Button>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Behavior</h2>
        <div class="space-y-3">
          <Button class="w-full" variant="secondary" @click="showNoOverlay = true">
            No Overlay
          </Button>
          <Button class="w-full" variant="secondary" @click="showNonDismissible = true">
            Non-Dismissible
          </Button>
          <Button class="w-full" variant="secondary" @click="showCustomStyle = true">
            Custom Styling
          </Button>
          <Button class="w-full" variant="outline" @click="showEdgeSwipe = true">
            Enable Edge Swipe (then swipe from screen edge)
          </Button>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>
        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre
            class="text-sm text-gray-300"
          ><code>import Drawer from '@/components/ui/Drawer.vue'

const open = ref(false)

&lt;Drawer
  v-model="open"
  side="left"
  size="85%"
  :show-overlay="true"
  :overlay-opacity="0.5"
  :dismissible="true"
  :enable-drag-to-close="true"
  :enable-edge-swipe="false"
  :rounded="true"
&gt;
  &lt;div class="p-4"&gt;Drawer content&lt;/div&gt;
&lt;/Drawer&gt;</code></pre>
        </div>
      </section>

      <section class="space-y-4 pb-8">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Features</h2>
        <ul class="space-y-2 text-gray-300 text-sm">
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Slides from any edge: left, right, top, bottom</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Drag-to-close with velocity detection</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Optional edge-swipe-to-open from any side</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Customizable size (% or px), overlay, rounding, z-index, duration</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Non-dismissible mode + Escape key support</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>Body scroll lock and proper Teleport to body</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-green-500">✓</span>
            <span>panelClass / overlayClass for full visual customization</span>
          </li>
        </ul>
      </section>
    </div>

    <!-- Left -->
    <Drawer v-model="showLeft" side="left" size="280px">
      <div class="flex items-center gap-3 px-4 py-5 border-b border-gray-800">
        <div class="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
          <User :size="20" class="text-blue-400" />
        </div>
        <div>
          <p class="text-white font-medium">Matthew</p>
          <p class="text-gray-400 text-xs">matpulis@outlook.com</p>
        </div>
      </div>
      <nav class="flex-1 overflow-y-auto py-2">
        <button
          v-for="item in navItems"
          :key="item.label"
          class="w-full flex items-center gap-3 px-4 py-3 text-gray-200 hover:bg-gray-800 active:bg-gray-700"
        >
          <component :is="item.icon" :size="18" class="text-gray-400" />
          <span>{{ item.label }}</span>
        </button>
      </nav>
      <div class="border-t border-gray-800 p-2">
        <button
          class="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-gray-800 active:bg-gray-700 rounded-lg"
        >
          <LogOut :size="18" />
          <span>Sign out</span>
        </button>
      </div>
    </Drawer>

    <!-- Right -->
    <Drawer v-model="showRight" side="right" size="320px">
      <div class="px-4 py-5 border-b border-gray-800">
        <h3 class="text-white font-semibold">Notifications</h3>
        <p class="text-gray-400 text-sm">3 unread</p>
      </div>
      <div class="flex-1 overflow-y-auto p-3 space-y-2">
        <div
          v-for="i in 12"
          :key="i"
          class="p-3 bg-gray-800 rounded-lg"
        >
          <p class="text-white text-sm">Notification {{ i }}</p>
          <p class="text-gray-400 text-xs mt-1">A short preview of the message...</p>
        </div>
      </div>
    </Drawer>

    <!-- Top -->
    <Drawer v-model="showTop" side="top" size="40%">
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">Top Drawer</h3>
        <p class="text-gray-400 text-sm">
          Useful for filters, search overlays, or quick settings dropping from the top.
        </p>
        <Button class="w-full" @click="showTop = false">Close</Button>
      </div>
    </Drawer>

    <!-- Bottom -->
    <Drawer v-model="showBottom" side="bottom" size="50%">
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">Bottom Drawer</h3>
        <p class="text-gray-400 text-sm">
          Like an action sheet but without snap points, pure side-style drawer.
        </p>
        <Button class="w-full" @click="showBottom = false">Close</Button>
      </div>
    </Drawer>

    <!-- Small -->
    <Drawer v-model="showSmall" side="left" size="260px">
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">Small Drawer</h3>
        <p class="text-gray-400 text-sm">Fixed 260px wide.</p>
      </div>
    </Drawer>

    <!-- Full -->
    <Drawer v-model="showFull" side="right" size="100%">
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">Full Width Drawer</h3>
        <p class="text-gray-400 text-sm">Covers the entire screen.</p>
        <Button class="w-full" @click="showFull = false">Close</Button>
      </div>
    </Drawer>

    <!-- No overlay -->
    <Drawer v-model="showNoOverlay" side="right" size="280px" :show-overlay="false">
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">No Overlay</h3>
        <p class="text-gray-400 text-sm">
          The page behind stays interactive. Drag or tap close.
        </p>
        <Button class="w-full" @click="showNoOverlay = false">Close</Button>
      </div>
    </Drawer>

    <!-- Non-dismissible -->
    <Drawer
      v-model="showNonDismissible"
      side="left"
      size="300px"
      :dismissible="false"
    >
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">Non-Dismissible</h3>
        <p class="text-gray-400 text-sm">
          Cannot be closed by dragging or tapping the overlay. Use the button.
        </p>
        <Button class="w-full" @click="showNonDismissible = false">Close manually</Button>
      </div>
    </Drawer>

    <!-- Custom styling -->
    <Drawer
      v-model="showCustomStyle"
      side="left"
      size="300px"
      :overlay-opacity="0.7"
      panel-class="!bg-gradient-to-b from-purple-900 to-indigo-950 border-r border-purple-700"
      overlay-class="bg-purple-950"
      :duration="400"
    >
      <div class="p-6 space-y-3 text-white">
        <h3 class="text-lg font-semibold">Custom Styling</h3>
        <p class="text-purple-200 text-sm">
          panelClass + overlayClass + duration override the defaults.
        </p>
        <Button class="w-full" @click="showCustomStyle = false">Close</Button>
      </div>
    </Drawer>

    <!-- Edge swipe -->
    <Drawer
      v-model="showEdgeSwipe"
      side="left"
      size="280px"
      :enable-edge-swipe="true"
      :edge-swipe-width="32"
    >
      <div class="p-6 space-y-3">
        <h3 class="text-lg font-semibold text-white">Edge Swipe Enabled</h3>
        <p class="text-gray-400 text-sm">
          Close this, then swipe from the very left edge of the screen on a touch device to
          re-open.
        </p>
        <Button class="w-full" @click="showEdgeSwipe = false">Close</Button>
      </div>
    </Drawer>
  </div>
</template>
