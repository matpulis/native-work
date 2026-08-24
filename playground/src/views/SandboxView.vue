<script setup lang="ts">
import { useNavigation } from '@nativework/core';
import { MousePointerClick, Sparkles, PanelBottom, PanelLeft, ListOrdered, RefreshCw, Type, TextCursorInput, CalendarClock, MessageSquareWarning } from 'lucide-vue-next';

const { to } = useNavigation();
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4">
        <h1 class="text-xl font-semibold text-white">Sandbox</h1>
        <p class="text-sm text-gray-400 mt-1">Explore components and features</p>
      </div>
    </header>

    <div class="p-4 space-y-3">
      <button
        @click="to('button')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
          <MousePointerClick :size="24" class="text-blue-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Button</h3>
          <p class="text-sm text-gray-400">Variants, sizes, icons and loading</p>
        </div>
      </button>

      <button
        @click="to('transitions')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
          <Sparkles :size="24" class="text-purple-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Transitions</h3>
          <p class="text-sm text-gray-400">Native-like route animations</p>
        </div>
      </button>

      <button
        @click="to('action-sheet')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
          <PanelBottom :size="24" class="text-green-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Action Sheet</h3>
          <p class="text-sm text-gray-400">Swipeable bottom sheet</p>
        </div>
      </button>

      <button
        @click="to('drawer')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
          <PanelLeft :size="24" class="text-orange-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Drawer</h3>
          <p class="text-sm text-gray-400">Native-like side drawer</p>
        </div>
      </button>

      <button
        @click="to('reorder')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center">
          <ListOrdered :size="24" class="text-pink-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Reorder</h3>
          <p class="text-sm text-gray-400">Drag-to-reorder list</p>
        </div>
      </button>

      <button
        @click="to('pull-to-refresh')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
          <RefreshCw :size="24" class="text-cyan-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Pull to refresh</h3>
          <p class="text-sm text-gray-400">Overscroll gesture with async hold</p>
        </div>
      </button>

      <button
        @click="to('typography')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center">
          <Type :size="24" class="text-amber-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Typography</h3>
          <p class="text-sm text-gray-400">Type scale from one central config</p>
        </div>
      </button>

      <button
        @click="to('forms')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center">
          <TextCursorInput :size="24" class="text-violet-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Forms</h3>
          <p class="text-sm text-gray-400">Zod-validated fields, switches and radios</p>
        </div>
      </button>

      <button
        @click="to('pickers')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-rose-500/20 rounded-lg flex items-center justify-center">
          <CalendarClock :size="24" class="text-rose-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Date and time</h3>
          <p class="text-sm text-gray-400">Calendar and wheel pickers in a sheet</p>
        </div>
      </button>

      <button
        @click="to('dialogs')"
        class="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex items-center gap-4 transition-colors"
      >
        <div class="w-12 h-12 bg-teal-500/20 rounded-lg flex items-center justify-center">
          <MessageSquareWarning :size="24" class="text-teal-400" />
        </div>
        <div class="text-left">
          <h3 class="text-white font-medium">Dialog</h3>
          <p class="text-sm text-gray-400">Alerts, prompts and your own layouts</p>
        </div>
      </button>
    </div>
  </div>
</template>
