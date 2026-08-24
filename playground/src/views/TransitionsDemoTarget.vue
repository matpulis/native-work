<script setup lang="ts">
import { Button, useNativeTransition, useNavigation } from '@nativework/core';
import { ChevronLeft, RotateCcw } from 'lucide-vue-next';

const { back } = useNavigation();
const { currentTransition } = useNativeTransition();
</script>

<template>
  <div class="h-full overflow-y-auto bg-linear-to-br from-blue-950 via-gray-950 to-purple-950 flex flex-col">
    <!-- Header -->
    <header class="sticky top-0 bg-gray-950/60 backdrop-blur-lg border-b border-gray-800/50 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Demo Screen</h1>
      </div>
    </header>

    <!-- Content -->
    <div class="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div class="space-y-6">
        <div
          class="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-blue-500/25"
        >
          <RotateCcw :size="48" class="text-white" />
        </div>

        <div class="space-y-2">
          <h2 class="text-2xl font-bold text-white">Transition Complete!</h2>
          <p class="text-gray-400 max-w-xs">
            This screen transitioned in from the
            <span class="text-blue-400 font-medium">{{ currentTransition.direction }}</span>
            direction.
          </p>
        </div>

        <div class="bg-gray-900/50 rounded-xl p-4 text-left max-w-xs mx-auto">
          <div class="text-xs text-gray-500 uppercase tracking-wider mb-2">Transition Used</div>
          <div class="grid grid-cols-2 gap-1 text-sm">
            <span class="text-gray-400">Direction:</span>
            <span class="text-white">{{ currentTransition.direction }}</span>
            <span class="text-gray-400">Duration:</span>
            <span class="text-white">{{ currentTransition.duration }}ms</span>
          </div>
        </div>

        <Button size="lg" @click="back()"> Go Back </Button>
      </div>
    </div>
  </div>
</template>
