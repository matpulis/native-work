<script setup lang="ts">
import { Button, useNavigation } from '@nativework/core';
import { Layers, ArrowRight, Box } from 'lucide-vue-next'

const { to } = useNavigation()
</script>

<template>
  <div class="flex flex-col items-center justify-center h-full p-8">
    <div class="text-center space-y-6">
      <div class="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto">
        <Layers :size="40" class="text-white" />
      </div>
      <h1 class="text-3xl font-bold text-white">Native Work</h1>
      <p class="text-gray-400 max-w-sm">
        A native-like app built with Vue, featuring smooth transitions and gesture support.
      </p>
      <div class="flex flex-col gap-3">
        <Button size="lg" @click="to('sandbox')">
          <template #icon-left><Box :size="18" /></template>
          Open Sandbox
          <template #icon-right><ArrowRight :size="18" /></template>
        </Button>
      </div>
    </div>
  </div>
</template>
