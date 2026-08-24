<script setup lang="ts">
import { ref } from 'vue'
import { Button, useNavigation } from '@nativework/core';
import { Plus, ArrowRight, Trash2, Settings, Download, Heart } from 'lucide-vue-next'

const { back } = useNavigation()

const variants = ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const
const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const
const roundedOptions = ['none', 'sm', 'md', 'lg', 'full'] as const

const isLoading = ref(false)
const simulateLoading = () => {
  isLoading.value = true
  setTimeout(() => {
    isLoading.value = false
  }, 2000)
}
</script>

<template>
  <div class="h-full overflow-y-auto pb-8">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Button</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <!-- Variants -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">Variants</h2>
        <div class="flex flex-wrap gap-3">
          <Button v-for="variant in variants" :key="variant" :variant="variant">
            {{ variant }}
          </Button>
        </div>
      </section>

      <!-- Sizes -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">Sizes</h2>
        <div class="flex flex-wrap items-end gap-3">
          <Button v-for="size in sizes" :key="size" :size="size">
            {{ size }}
          </Button>
        </div>
      </section>

      <!-- Rounded -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">Border Radius</h2>
        <div class="flex flex-wrap gap-3">
          <Button v-for="rounded in roundedOptions" :key="rounded" :rounded="rounded">
            {{ rounded }}
          </Button>
        </div>
      </section>

      <!-- With Icons -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">With Icons</h2>
        <div class="flex flex-wrap gap-3">
          <Button>
            <template #icon-left><Plus :size="16" /></template>
            Add
          </Button>
          <Button variant="secondary">
            <template #icon-right><ArrowRight :size="16" /></template>
            Continue
          </Button>
          <Button variant="destructive">
            <template #icon-left><Trash2 :size="16" /></template>
            Delete
          </Button>
        </div>
      </section>

      <!-- Icon Only -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">Icon Only</h2>
        <div class="flex flex-wrap gap-3">
          <Button icon-only size="sm">
            <Plus :size="16" />
          </Button>
          <Button icon-only variant="secondary">
            <Settings :size="18" />
          </Button>
          <Button icon-only variant="outline" rounded="full">
            <Heart :size="18" />
          </Button>
          <Button icon-only variant="ghost" size="lg">
            <Download :size="20" />
          </Button>
          <Button icon-only variant="destructive" rounded="full">
            <Trash2 :size="18" />
          </Button>
        </div>
      </section>

      <!-- States -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">States</h2>
        <div class="flex flex-wrap gap-3">
          <Button>Default</Button>
          <Button disabled>Disabled</Button>
          <Button :loading="isLoading" @click="simulateLoading">
            {{ isLoading ? 'Loading...' : 'Click me' }}
          </Button>
        </div>
      </section>

      <!-- Full Width -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wide">Full Width</h2>
        <div class="space-y-2">
          <Button full-width>
            <template #icon-left><Download :size="16" /></template>
            Download
          </Button>
          <Button full-width variant="outline">
            Cancel
          </Button>
        </div>
      </section>
    </div>
  </div>
</template>
