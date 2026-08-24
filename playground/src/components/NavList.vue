<script setup lang="ts">
import type { Component } from 'vue';
import { ChevronRight } from 'lucide-vue-next';
import { useNavigation } from '@nativework/core';

export interface NavItem {
  name: string;
  description?: string;
  route: string;
  icon?: Component;
  tint?: string;
}

defineProps<{ items: NavItem[] }>();

const { to } = useNavigation();
</script>

<template>
  <div class="space-y-2">
    <button
      v-for="item in items"
      :key="item.route"
      class="w-full flex items-center gap-4 p-3.5 bg-gray-900 hover:bg-gray-800 active:bg-gray-800/70 border border-gray-800 rounded-xl transition-colors"
      @click="to(item.route)"
    >
      <div
        v-if="item.icon"
        class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        :class="item.tint ?? 'bg-blue-500/20 text-blue-400'"
      >
        <component :is="item.icon" :size="20" />
      </div>
      <div class="text-left min-w-0 flex-1">
        <div class="text-white font-medium">{{ item.name }}</div>
        <div v-if="item.description" class="text-sm text-gray-400 truncate">
          {{ item.description }}
        </div>
      </div>
      <ChevronRight :size="18" class="text-gray-600 shrink-0" />
    </button>
  </div>
</template>
