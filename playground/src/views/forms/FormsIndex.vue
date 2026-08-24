<script setup lang="ts">
import {
  AlignLeft,
  CalendarClock,
  CircleDot,
  KeyRound,
  ListChecks,
  SlidersHorizontal,
  TextCursorInput,
  ToggleRight,
} from 'lucide-vue-next';
import DemoPage from '../../components/DemoPage.vue';
import NavList, { type NavItem } from '../../components/NavList.vue';

const controls: NavItem[] = [
  {
    name: 'TextField',
    description: 'Types, prefixes, clear, reveal, counter',
    route: 'forms-text-field',
    icon: TextCursorInput,
    tint: 'bg-blue-500/20 text-blue-400',
  },
  {
    name: 'TextArea',
    description: 'Auto-growing multiline input',
    route: 'forms-text-area',
    icon: AlignLeft,
    tint: 'bg-indigo-500/20 text-indigo-400',
  },
  {
    name: 'ToggleSwitch',
    description: 'Draggable thumb, settings-row layout',
    route: 'forms-toggle',
    icon: ToggleRight,
    tint: 'bg-emerald-500/20 text-emerald-400',
  },
  {
    name: 'RadioGroup',
    description: 'List and dot variants, arrow keys',
    route: 'forms-radio',
    icon: CircleDot,
    tint: 'bg-purple-500/20 text-purple-400',
  },
  {
    name: 'Slider',
    description: 'Single value, range, marks',
    route: 'forms-slider',
    icon: SlidersHorizontal,
    tint: 'bg-amber-500/20 text-amber-400',
  },
  {
    name: 'PinInput',
    description: 'Grouped codes, numeric or alphanumeric',
    route: 'forms-pin',
    icon: KeyRound,
    tint: 'bg-rose-500/20 text-rose-400',
  },
  {
    name: 'Date & time',
    description: 'Calendar and wheel pickers',
    route: 'pickers',
    icon: CalendarClock,
    tint: 'bg-cyan-500/20 text-cyan-400',
  },
];

const built: NavItem[] = [
  {
    name: 'Complete forms',
    description: 'Three real forms, validated end to end with Zod',
    route: 'forms-examples',
    icon: ListChecks,
    tint: 'bg-teal-500/20 text-teal-400',
  },
  {
    name: 'Appearance & validation',
    description: 'One config driving size, variant and timing',
    route: 'forms-config',
    icon: SlidersHorizontal,
    tint: 'bg-gray-700 text-gray-300',
  },
];
</script>

<template>
  <DemoPage title="Forms" back-to="sandbox">
    <section class="space-y-3">
      <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Controls</h2>
      <p class="text-gray-500 text-sm">
        Each control on its own page: every option exercised, with the code to implement it.
      </p>
      <NavList :items="controls" />
    </section>

    <section class="space-y-3">
      <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Put together</h2>
      <NavList :items="built" />
    </section>
  </DemoPage>
</template>
