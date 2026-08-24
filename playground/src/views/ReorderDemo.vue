<script setup lang="ts">
import { ref } from 'vue';
import { Button, Reorder, useNavigation } from '@nativework/core';
import {
  ChevronLeft,
  GripVertical,
  Music,
  Image,
  Film,
  Mic,
  Headphones,
  Lock,
  Keyboard,
  ShieldCheck,
} from 'lucide-vue-next';

const { back } = useNavigation();

const rowClass =
  'bg-gray-900 border border-gray-800 rounded-xl mb-2 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

interface Track {
  id: number;
  title: string;
  artist: string;
  duration: string;
  icon: typeof Music;
}

const tracks = ref<Track[]>([
  { id: 1, title: 'Lost in the Echo', artist: 'Aurora Hills', duration: '3:42', icon: Music },
  { id: 2, title: 'Midnight Reverie', artist: 'Cassia Vale', duration: '4:18', icon: Mic },
  { id: 3, title: 'Crimson Sky', artist: 'Tidal Bloom', duration: '5:01', icon: Headphones },
  { id: 4, title: 'Silent Bloom', artist: 'Aurora Hills', duration: '3:55', icon: Music },
  { id: 5, title: 'Paper Boats', artist: 'Indigo Shore', duration: '4:30', icon: Film },
  { id: 6, title: 'Velvet Static', artist: 'Cassia Vale', duration: '3:12', icon: Image },
  { id: 7, title: 'Harbour Lights', artist: 'Indigo Shore', duration: '4:04', icon: Music },
  { id: 8, title: 'Glass Orchard', artist: 'Tidal Bloom', duration: '2:58', icon: Headphones },
  { id: 9, title: 'Salt and Ember', artist: 'Aurora Hills', duration: '5:22', icon: Mic },
  { id: 10, title: 'Northern Wire', artist: 'Cassia Vale', duration: '3:37', icon: Film },
  { id: 11, title: 'Slow Cartography', artist: 'Tidal Bloom', duration: '4:46', icon: Image },
  { id: 12, title: 'Afterglow Transit', artist: 'Indigo Shore', duration: '3:29', icon: Music },
]);

interface SettingItem { id: string; label: string; color: string }
interface LockItem { id: number; label: string; locked?: boolean }
interface CardItem { id: string; label: string; tint: string }
interface ApprovalItem { id: number; label: string }

const handleItems = ref<SettingItem[]>([
  { id: 'a', label: 'Profile', color: 'from-blue-500 to-blue-700' },
  { id: 'b', label: 'Notifications', color: 'from-purple-500 to-purple-700' },
  { id: 'c', label: 'Privacy', color: 'from-pink-500 to-pink-700' },
  { id: 'd', label: 'Storage', color: 'from-orange-500 to-orange-700' },
  { id: 'e', label: 'Accessibility', color: 'from-emerald-500 to-emerald-700' },
]);

const lockedList = ref<LockItem[]>([
  { id: 1, label: 'Pinned to top', locked: true },
  { id: 2, label: 'Movable item A' },
  { id: 3, label: 'Movable item B' },
  { id: 4, label: 'Movable item C' },
  { id: 5, label: 'Pinned to bottom', locked: true },
]);

const cards = ref<CardItem[]>([
  { id: 'c1', label: 'Today', tint: 'from-sky-500/30 to-sky-700/30' },
  { id: 'c2', label: 'Upcoming', tint: 'from-violet-500/30 to-violet-700/30' },
  { id: 'c3', label: 'Flagged', tint: 'from-rose-500/30 to-rose-700/30' },
  { id: 'c4', label: 'Archive', tint: 'from-amber-500/30 to-amber-700/30' },
  { id: 'c5', label: 'Drafts', tint: 'from-teal-500/30 to-teal-700/30' },
  { id: 'c6', label: 'Shared', tint: 'from-fuchsia-500/30 to-fuchsia-700/30' },
]);

const approvals = ref<ApprovalItem[]>([
  { id: 1, label: 'Deploy pipeline' },
  { id: 2, label: 'Database migration' },
  { id: 3, label: 'Cache warmup' },
  { id: 4, label: 'Smoke tests' },
]);

/* beforeReorder: the drop waits on this, then either settles or snaps back. */
const lockFirstSlot = ref(true);
const guardState = ref<'idle' | 'checking' | 'allowed' | 'rejected'>('idle');

async function approveMove({ to }: { from: number; to: number }) {
  guardState.value = 'checking';
  await new Promise((r) => setTimeout(r, 450));
  const allowed = !(lockFirstSlot.value && to === 0);
  guardState.value = allowed ? 'allowed' : 'rejected';
  return allowed;
}

/* Event log, start / target-change / reorder / cancel / end. */
const log = ref<string[]>([]);
function push(entry: string) {
  log.value = [entry, ...log.value].slice(0, 6);
}
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Reorder</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <div
        class="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-sm"
      >
        <Keyboard :size="18" class="text-blue-300 shrink-0 mt-0.5" />
        <p class="text-blue-100/80">
          Every list below is keyboard operable: <kbd class="text-white">Tab</kbd> to a row,
          <kbd class="text-white">Space</kbd> to pick it up, arrows to move,
          <kbd class="text-white">Space</kbd> to drop,
          <kbd class="text-white">Esc</kbd> to cancel.
        </p>
      </div>

      <!-- Long-press anywhere + auto-scroll + placeholder -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Long-press to drag
        </h2>
        <p class="text-gray-500 text-sm">
          Press and hold any row, then drag. Drag to the top or bottom edge of the screen and the
          list auto-scrolls; the dashed gap shows where the item will land.
        </p>
        <Reorder
          v-model="tracks"
          item-key="id"
          :item-class="rowClass"
          placeholder-class="rounded-xl border-2 border-dashed border-indigo-400/40 bg-indigo-400/5"
          :item-label="(t: Track) => t.title"
          @start="(i) => push(`start: ${tracks[i]?.title}`)"
          @target-change="(p) => push(`target-change: ${p.from} → ${p.to}`)"
          @reorder="(p) => push(`reorder: ${p.from} → ${p.to}`)"
          @cancel="(i) => push(`cancel: index ${i}`)"
        >
          <template #default="{ item }">
            <div class="flex items-center gap-3 p-3">
              <div
                class="w-10 h-10 rounded-lg bg-linear-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center shrink-0"
              >
                <component :is="item.icon" :size="18" class="text-indigo-300" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-white font-medium truncate">{{ item.title }}</p>
                <p class="text-gray-400 text-sm truncate">{{ item.artist }}</p>
              </div>
              <span class="text-xs text-gray-500 tabular-nums">{{ item.duration }}</span>
            </div>
          </template>
        </Reorder>
      </section>

      <!-- Handle only + lift styling -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Handle-only drag
        </h2>
        <p class="text-gray-500 text-sm">
          Items only respond to the grip handle, and the lifted row tilts and fades slightly
          (<code class="text-gray-400">liftRotate</code>,
          <code class="text-gray-400">liftOpacity</code>).
        </p>
        <Reorder
          v-model="handleItems"
          item-key="id"
          handle-only
          :lift-rotate="1.5"
          :lift-opacity="0.9"
          :lift-scale="1.04"
          :item-class="rowClass"
          :item-label="(i: SettingItem) => i.label"
          @reorder="(p) => push(`settings: ${p.from} → ${p.to}`)"
        >
          <template #default="{ item }">
            <div class="flex items-center gap-3 p-3">
              <div class="w-10 h-10 rounded-lg bg-linear-to-br shrink-0" :class="item.color" />
              <div class="flex-1 min-w-0">
                <p class="text-white font-medium">{{ item.label }}</p>
              </div>
              <button
                data-reorder-handle
                class="p-2 -mr-1 text-gray-500 hover:text-gray-300 active:text-white"
                aria-label="Drag handle"
              >
                <GripVertical :size="20" />
              </button>
            </div>
          </template>
        </Reorder>
      </section>

      <!-- disabledItem predicate + bounds clamping -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Pinned items</h2>
        <p class="text-gray-500 text-sm">
          Pinned rows are marked with a <code class="text-gray-400">disabledItem</code> predicate
          rather than indices. They can't be picked up, crossed, or displaced, dragging is clamped
          to the region between them.
        </p>
        <Reorder
          v-model="lockedList"
          item-key="id"
          :disabled-item="(i: LockItem) => !!i.locked"
          :item-class="rowClass"
          active-class="ring-2 ring-blue-500/50"
          :item-label="(i: LockItem) => i.label"
          @reorder="(p) => push(`pinned: ${p.from} → ${p.to}`)"
        >
          <template #default="{ item, disabled }">
            <div class="flex items-center gap-3 p-3" :class="disabled ? 'opacity-60' : ''">
              <div
                class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                :class="disabled ? 'bg-gray-800' : 'bg-blue-500/20'"
              >
                <Lock v-if="disabled" :size="16" class="text-gray-500" />
                <GripVertical v-else :size="16" class="text-blue-400" />
              </div>
              <p class="text-white">{{ item.label }}</p>
            </div>
          </template>
        </Reorder>
      </section>

      <!-- Horizontal axis -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Horizontal axis</h2>
        <p class="text-gray-500 text-sm">
          <code class="text-gray-400">axis="x"</code> with a flex
          <code class="text-gray-400">containerClass</code>. Arrow left/right drive it from the
          keyboard, and dragging past either edge scrolls the strip.
        </p>
        <div class="-mx-4 px-4 overflow-x-auto pb-2">
          <Reorder
            v-model="cards"
            item-key="id"
            axis="x"
            container-class="flex gap-3 w-max"
            :press-delay="120"
            item-class="w-36 shrink-0 rounded-xl border border-gray-800 bg-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            placeholder-class="rounded-xl border-2 border-dashed border-teal-400/40 bg-teal-400/5"
            :item-label="(c: CardItem) => c.label"
            @reorder="(p) => push(`cards: ${p.from} → ${p.to}`)"
          >
            <template #default="{ item }">
              <div class="h-28 p-3 flex flex-col justify-between">
                <div class="w-8 h-8 rounded-lg bg-linear-to-br" :class="item.tint" />
                <p class="text-white text-sm font-medium">{{ item.label }}</p>
              </div>
            </template>
          </Reorder>
        </div>
      </section>

      <!-- beforeReorder guard + cancel -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Guarded drop</h2>
        <p class="text-gray-500 text-sm">
          <code class="text-gray-400">beforeReorder</code> runs before the item settles. This one
          takes 450ms to answer and refuses anything dropped into first place.
        </p>
        <label class="flex items-center gap-2 text-sm text-gray-300">
          <input v-model="lockFirstSlot" type="checkbox" class="accent-blue-500" />
          Reject drops into position 1
        </label>
        <Reorder
          v-model="approvals"
          item-key="id"
          :before-reorder="approveMove"
          :item-class="rowClass"
          :item-label="(i: ApprovalItem) => i.label"
          @reorder="(p) => push(`approved: ${p.from} → ${p.to}`)"
          @cancel="() => push('drop rejected by guard')"
        >
          <template #default="{ item, index }">
            <div class="flex items-center gap-3 p-3">
              <span class="w-6 text-center text-xs text-gray-500 tabular-nums">
                {{ index + 1 }}
              </span>
              <ShieldCheck :size="16" class="text-emerald-400 shrink-0" />
              <p class="text-white flex-1">{{ item.label }}</p>
            </div>
          </template>
        </Reorder>
        <div
          class="text-sm px-3 py-2 rounded-lg border"
          :class="{
            'text-gray-500 border-gray-800 bg-gray-900': guardState === 'idle',
            'text-amber-200 border-amber-500/30 bg-amber-500/10': guardState === 'checking',
            'text-emerald-200 border-emerald-500/30 bg-emerald-500/10': guardState === 'allowed',
            'text-rose-200 border-rose-500/30 bg-rose-500/10': guardState === 'rejected',
          }"
        >
          <template v-if="guardState === 'idle'">Guard idle, drop a row to trigger it.</template>
          <template v-else-if="guardState === 'checking'">Checking with the server...</template>
          <template v-else-if="guardState === 'allowed'">Move approved.</template>
          <template v-else>Rejected, the item snapped back.</template>
        </div>
      </section>

      <!-- Event log -->
      <section class="space-y-2">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Events</h2>
        <div
          class="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-300 font-mono space-y-1 min-h-24"
        >
          <p v-if="!log.length" class="text-gray-600">-</p>
          <p v-for="(entry, i) in log" :key="i" :class="i === 0 ? 'text-white' : 'text-gray-500'">
            {{ entry }}
          </p>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>
        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre v-pre class="text-sm text-gray-300"><code>import Reorder from '@/components/ui/Reorder.vue'

&lt;Reorder
  v-model="items"
  item-key="id"
  axis="y"                        &lt;!-- or "x" --&gt;
  container-class="flex gap-3"    &lt;!-- layout for the list itself --&gt;
  :handle-only="false"
  :press-delay="200"
  :animation-duration="250"
  :disabled-item="(item) =&gt; item.locked"
  :clamp-to-bounds="true"
  :auto-scroll="true"
  :scroll-threshold="64"
  :scroll-speed="14"
  :cancel-on-escape="true"
  :keyboard="true"
  :item-label="(item) =&gt; item.title"
  :lift-scale="1.02"
  :lift-rotate="0"
  :lift-opacity="1"
  :haptic-on-swap="true"
  placeholder-class="border-2 border-dashed"
  :before-reorder="({ from, to, items }) =&gt; confirmMove(items)"
  @start="onStart"
  @target-change="onTargetChange"
  @reorder="onReorder"
  @cancel="onCancel"
  @end="onEnd"
&gt;
  &lt;template #default="{ item, index, isActive, disabled }"&gt;
    &lt;div class="row"&gt;{{ item.title }}&lt;/div&gt;
  &lt;/template&gt;
  &lt;template #placeholder&gt;&lt;div class="gap" /&gt;&lt;/template&gt;
&lt;/Reorder&gt;</code></pre>
        </div>
      </section>
    </div>
  </div>
</template>
