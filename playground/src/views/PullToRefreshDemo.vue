<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { Button, PullToRefresh, useNavigation, type PullMode } from '@nativework/core';
import { ChevronLeft, RefreshCw, Inbox, ArrowDown, Cloud } from 'lucide-vue-next';

const { back } = useNavigation();

interface Message {
  id: number;
  from: string;
  subject: string;
  time: string;
}

const senders = ['Aurora Hills', 'Cassia Vale', 'Tidal Bloom', 'Indigo Shore', 'Paper Boats'];
const subjects = [
  'Re: shipping the beta',
  'Design review notes',
  'Invoice #4821',
  'Standup moved to 10:30',
  'Weekend plans?',
];

let nextId = 1;
function makeMessage(): Message {
  const stamp = new Date();
  return {
    id: nextId++,
    from: senders[nextId % senders.length] ?? 'Unknown',
    subject: subjects[nextId % subjects.length] ?? 'No subject',
    time: `${stamp.getHours()}:${String(stamp.getMinutes()).padStart(2, '0')}`,
  };
}

const messages = ref<Message[]>(Array.from({ length: 8 }, makeMessage));

/* 1, promise handler: the spinner holds until this resolves. */
async function loadNewer() {
  await new Promise((r) => setTimeout(r, 1200));
  messages.value = [makeMessage(), makeMessage(), ...messages.value];
  push('refreshed: 2 new messages');
}

/* Tunables driven from the demo controls. */
const mode = ref<PullMode>('content');
const threshold = ref(64);
const resistance = ref(1);
const disabled = ref(false);

/* 2, controlled via v-model:refreshing, triggered from a toolbar button. */
const isSyncing = ref(false);
// Controlled state: whoever flips it, the toolbar button or the gesture, starts
// the same work, and clearing it ends the spinner.
watch(isSyncing, (syncing) => {
  if (!syncing) return;
  setTimeout(() => {
    isSyncing.value = false;
    push('sync finished');
  }, 1600);
});
function syncFromToolbar() {
  isSyncing.value = true;
}

/* 3, done-style callback instead of a promise. */
const notes = ref(['Buy milk', 'Renew domain', 'Call the landlord']);
function reloadNotes(done: () => void) {
  setTimeout(() => {
    notes.value = [`Synced at ${new Date().toLocaleTimeString()}`, ...notes.value].slice(0, 6);
    done();
  }, 900);
}

/* 4, bottom edge: pull up to load more. */
const feed = ref(Array.from({ length: 6 }, (_, i) => `Item ${i + 1}`));
async function loadMore() {
  await new Promise((r) => setTimeout(r, 900));
  const start = feed.value.length;
  feed.value = [...feed.value, ...Array.from({ length: 4 }, (_, i) => `Item ${start + i + 1}`)];
  push(`loaded more: ${feed.value.length} items`);
}

const log = ref<string[]>([]);
function push(entry: string) {
  log.value = [entry, ...log.value].slice(0, 5);
}

const pullReadout = ref('0px');
const armedNow = ref(false);
const readoutClass = computed(() =>
  armedNow.value ? 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' : 'text-gray-400 border-gray-800 bg-gray-900',
);
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Pull to refresh</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <!-- Controls -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Tuning</h2>
        <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-4">
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Mode</span>
            <div class="flex gap-2">
              <button
                v-for="m in (['content', 'overlay'] as PullMode[])"
                :key="m"
                class="px-3 py-1.5 rounded-lg text-sm border transition-colors"
                :class="
                  mode === m
                    ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
                    : 'bg-gray-950 border-gray-800 text-gray-400'
                "
                @click="mode = m"
              >
                {{ m }}
              </button>
            </div>
          </div>
          <label class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Threshold</span>
            <input v-model.number="threshold" type="range" min="32" max="140" class="flex-1 accent-blue-500" />
            <span class="text-xs text-gray-500 tabular-nums w-12 text-right">{{ threshold }}px</span>
          </label>
          <label class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Resistance</span>
            <input v-model.number="resistance" type="range" min="0.2" max="1" step="0.05" class="flex-1 accent-blue-500" />
            <span class="text-xs text-gray-500 tabular-nums w-12 text-right">{{ resistance.toFixed(2) }}</span>
          </label>
          <label class="flex items-center gap-2 text-sm text-gray-300">
            <input v-model="disabled" type="checkbox" class="accent-blue-500" />
            Disabled
          </label>
          <div class="text-sm px-3 py-2 rounded-lg border font-mono" :class="readoutClass">
            pull: {{ pullReadout }} · {{ armedNow ? 'armed' : 'not armed' }}
          </div>
        </div>
      </section>

      <!-- 1: promise handler -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Async handler</h2>
        <p class="text-gray-500 text-sm">
          The handler returns a promise, so the spinner holds until it resolves. The list has its
          own scroller, pull from the top of it.
        </p>
        <PullToRefresh
          :on-refresh="loadNewer"
          :mode="mode"
          :threshold="threshold"
          :resistance="resistance"
          :disabled="disabled"
          container-class="h-72 overflow-y-auto bg-gray-900 border border-gray-800 rounded-xl"
          @pull="(p) => (pullReadout = `${Math.round(p.distance)}px`)"
          @armed="armedNow = true"
          @end="armedNow = false"
          @cancel="armedNow = false"
          @start="push('refresh started')"
        >
          <ul class="divide-y divide-gray-800">
            <li v-for="m in messages" :key="m.id" class="flex items-center gap-3 p-3">
              <div class="w-9 h-9 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                <Inbox :size="16" class="text-indigo-300" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-white text-sm font-medium truncate">{{ m.from }}</p>
                <p class="text-gray-400 text-sm truncate">{{ m.subject }}</p>
              </div>
              <span class="text-xs text-gray-500 tabular-nums">{{ m.time }}</span>
            </li>
          </ul>
        </PullToRefresh>
      </section>

      <!-- 2: controlled + custom indicator -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Controlled + custom indicator
        </h2>
        <p class="text-gray-500 text-sm">
          <code class="text-gray-400">v-model:refreshing</code> lets a toolbar button drive the same
          state as the gesture, and the
          <code class="text-gray-400">#indicator</code> slot replaces the spinner entirely.
        </p>
        <Button size="sm" variant="secondary" :disabled="isSyncing" @click="syncFromToolbar">
          <template #icon-left><RefreshCw :size="16" :class="isSyncing ? 'animate-spin' : ''" /></template>
          {{ isSyncing ? 'Syncing...' : 'Sync now' }}
        </Button>
        <PullToRefresh
          v-model:refreshing="isSyncing"
          :indicator-size="56"
          :hold-distance="72"
          container-class="h-56 overflow-y-auto bg-gray-900 border border-gray-800 rounded-xl"
          @start="push('controlled refresh started')"
          @end="push('controlled refresh ended')"
        >
          <template #indicator="{ progress, armed, refreshing }">
            <div
              class="px-3 py-1.5 rounded-full border text-xs font-medium flex items-center gap-2 transition-colors"
              :class="
                refreshing
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                  : armed
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                    : 'bg-gray-800 border-gray-700 text-gray-400'
              "
            >
              <Cloud :size="14" :class="refreshing ? 'animate-pulse' : ''" />
              <span v-if="refreshing">Syncing...</span>
              <span v-else-if="armed">Let go to sync</span>
              <span v-else>{{ Math.round(progress * 100) }}%</span>
            </div>
          </template>

          <ul class="divide-y divide-gray-800">
            <li v-for="m in messages.slice(0, 6)" :key="m.id" class="p-3">
              <p class="text-white text-sm">{{ m.subject }}</p>
              <p class="text-gray-500 text-xs">{{ m.from }}</p>
            </li>
          </ul>
        </PullToRefresh>
      </section>

      <!-- 3: done callback + overlay mode -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
          Callback handler, overlay mode
        </h2>
        <p class="text-gray-500 text-sm">
          A handler that declares <code class="text-gray-400">done</code> owns completion, for
          callback-style APIs. In <code class="text-gray-400">overlay</code> mode the list stays put
          and only the indicator moves.
        </p>
        <PullToRefresh
          :on-refresh="reloadNotes"
          mode="overlay"
          show-label
          refreshing-text="Fetching notes..."
          container-class="h-48 overflow-y-auto bg-gray-900 border border-gray-800 rounded-xl"
        >
          <ul class="divide-y divide-gray-800">
            <li v-for="(note, i) in notes" :key="i" class="p-3 text-white text-sm">{{ note }}</li>
          </ul>
        </PullToRefresh>
      </section>

      <!-- 4: bottom edge -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Pull up to load more</h2>
        <p class="text-gray-500 text-sm">
          <code class="text-gray-400">edge="bottom"</code> mirrors the whole gesture: scroll to the
          end of the strip and keep pulling.
        </p>
        <PullToRefresh
          :on-refresh="loadMore"
          edge="bottom"
          :threshold="56"
          refreshing-text="Loading more..."
          container-class="h-56 overflow-y-auto bg-gray-900 border border-gray-800 rounded-xl"
        >
          <ul class="divide-y divide-gray-800">
            <li v-for="item in feed" :key="item" class="p-3 text-white text-sm flex items-center gap-2">
              <ArrowDown :size="14" class="text-gray-600" />
              {{ item }}
            </li>
          </ul>
        </PullToRefresh>
      </section>

      <section class="space-y-2">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Events</h2>
        <div class="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-sm font-mono space-y-1 min-h-20">
          <p v-if="!log.length" class="text-gray-600">-</p>
          <p v-for="(entry, i) in log" :key="i" :class="i === 0 ? 'text-white' : 'text-gray-500'">
            {{ entry }}
          </p>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>
        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre v-pre class="text-sm text-gray-300"><code>import PullToRefresh from '@/components/ui/PullToRefresh.vue'

&lt;!-- promise handler --&gt;
&lt;PullToRefresh :on-refresh="load"&gt;
  &lt;MyList /&gt;
&lt;/PullToRefresh&gt;

&lt;!-- callback handler: declare `done` and call it --&gt;
&lt;PullToRefresh :on-refresh="(done) =&gt; fetchThings(done)" /&gt;

&lt;!-- controlled: the gesture and your own buttons share one state --&gt;
&lt;PullToRefresh v-model:refreshing="isLoading" /&gt;

&lt;PullToRefresh
  edge="top"                &lt;!-- or "bottom" to load more --&gt;
  mode="content"            &lt;!-- or "overlay" --&gt;
  :threshold="64"
  :max-pull="140"
  :resistance="0.6"
  :hold-distance="56"
  :min-duration="500"
  :timeout="15000"
  :disabled="false"
  :haptic-on-arm="true"
  :lock-overscroll="true"
  :scroller="externalScrollEl"
  container-class="h-72 overflow-y-auto"
  @pull="({ distance, progress }) =&gt; {}"
  @armed="onArmed"
  @start="onStart"
  @end="onEnd"
  @cancel="onCancel"
&gt;
  &lt;template #indicator="{ progress, armed, refreshing, text }"&gt;
    &lt;MySpinner :progress="progress" /&gt;
  &lt;/template&gt;
&lt;/PullToRefresh&gt;</code></pre>
        </div>
      </section>
    </div>
  </div>
</template>
