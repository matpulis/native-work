<script setup lang="ts">
import { computed, ref } from 'vue';
import { z } from 'zod';
import { ChevronLeft, PartyPopper, Trash2 } from 'lucide-vue-next';
import {
  Button,
  Dialog,
  DialogConfirm,
  DialogProvider,
  DialogPrompt,
  Text,
  useDialog,
  useNavigation,
  type DialogSize,
  type DialogTone,
} from '@nativework/core';

const { back } = useNavigation();
const { alert, confirm, prompt } = useDialog();

/* Config */
const size = ref<DialogSize>('md');
const dismissible = ref(true);
const sizes: DialogSize[] = ['sm', 'md', 'lg', 'full'];
const providerConfig = computed(() => ({ size: size.value, dismissible: dismissible.value }));

/* Declarative */
const tone = ref<DialogTone>('default');
const actions = ref<'row' | 'stacked'>('row');
const confirmOpen = ref(false);
const asyncOpen = ref(false);
const promptOpen = ref(false);
const notesOpen = ref(false);
const customOpen = ref(false);

const tones: DialogTone[] = ['default', 'destructive', 'warning', 'success'];
const log = ref<string[]>([]);
function push(entry: string) {
  log.value = [entry, ...log.value].slice(0, 5);
}

async function saveToServer() {
  await new Promise((resolve) => setTimeout(resolve, 1100));
  push('async confirm: resolved, dialog closed itself');
}

const nickname = ref('Ada');
const nicknameSchema = z
  .string()
  .min(2, 'At least 2 characters')
  .max(16, 'Keep it under 16 characters');

/* Imperative */
async function runConfirm() {
  const ok = await confirm({
    title: 'Delete note?',
    message: 'This cannot be undone.',
    tone: 'destructive',
    confirmLabel: 'Delete',
  });
  push(`await confirm() → ${ok}`);
}

async function runPrompt() {
  const name = await prompt({
    title: 'Rename list',
    label: 'List name',
    value: 'Groceries',
    placeholder: 'Enter a name',
    required: true,
  });
  push(`await prompt() → ${name === null ? 'null (cancelled)' : `"${name}"`}`);
}

async function runFlow() {
  const name = await prompt({ title: 'Name your workspace', label: 'Workspace', required: true });
  if (name === null) return push('flow: cancelled at the prompt');
  const ok = await confirm({ title: `Create "${name}"?`, tone: 'success', confirmLabel: 'Create' });
  if (!ok) return push('flow: cancelled at the confirm');
  await alert({ title: 'All set', message: `${name} is ready.`, tone: 'success' });
  push(`flow: created "${name}"`);
}

const pill = 'px-3 py-1.5 rounded-lg text-sm border transition-colors capitalize';
function pillClass(active: boolean) {
  return active
    ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
    : 'bg-gray-950 border-gray-800 text-gray-400';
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
        <h1 class="text-lg font-semibold text-white">Dialog</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Config</h2>
        <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Size</span>
            <div class="flex flex-wrap gap-2">
              <button v-for="s in sizes" :key="s" :class="[pill, pillClass(size === s)]" @click="size = s">
                {{ s }}
              </button>
            </div>
          </div>
          <label class="flex items-center gap-2 text-sm text-gray-300">
            <input v-model="dismissible" type="checkbox" class="accent-blue-500" />
            Dismissible (tap the backdrop)
          </label>
        </div>
      </section>

      <DialogProvider :config="providerConfig">
        <div class="space-y-8">
          <!-- Pre-built confirm -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              DialogConfirm
            </h2>
            <p class="text-gray-500 text-sm">
              Tone drives the icon, the accent and the confirm button. Actions sit in a row, or
              stack for longer labels.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
              <div class="flex items-center gap-3">
                <span class="text-sm text-gray-400 w-20 shrink-0">Tone</span>
                <div class="flex flex-wrap gap-2">
                  <button v-for="t in tones" :key="t" :class="[pill, pillClass(tone === t)]" @click="tone = t">
                    {{ t }}
                  </button>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm text-gray-400 w-20 shrink-0">Actions</span>
                <div class="flex gap-2">
                  <button :class="[pill, pillClass(actions === 'row')]" @click="actions = 'row'">row</button>
                  <button :class="[pill, pillClass(actions === 'stacked')]" @click="actions = 'stacked'">
                    stacked
                  </button>
                </div>
              </div>
              <div class="flex flex-wrap gap-2 pt-1">
                <Button size="sm" @click="confirmOpen = true">Open confirm</Button>
                <Button size="sm" variant="secondary" @click="asyncOpen = true">Async confirm</Button>
              </div>
            </div>
          </section>

          <!-- Prompt -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">DialogPrompt</h2>
            <p class="text-gray-500 text-sm">
              A field in a dialog, validated by the same Zod schemas the form kit uses. Enter
              confirms.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
              <div class="flex flex-wrap gap-2">
                <Button size="sm" @click="promptOpen = true">Validated prompt</Button>
                <Button size="sm" variant="secondary" @click="notesOpen = true">Multiline</Button>
              </div>
              <Text variant="footnote" color="tertiary">nickname: "{{ nickname }}"</Text>
            </div>
          </section>

          <!-- Custom -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              Your own layout
            </h2>
            <p class="text-gray-500 text-sm">
              <code class="text-gray-400">&lt;Dialog&gt;</code> on its own is just the shell -
              backdrop, transition, focus trap, escape and scroll lock. Everything inside is yours.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <Button size="sm" variant="secondary" @click="customOpen = true">Open custom</Button>
            </div>
          </section>

          <!-- Imperative -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              useDialog()
            </h2>
            <p class="text-gray-500 text-sm">
              With a <code class="text-gray-400">&lt;DialogHost /&gt;</code> mounted, dialogs can be
              awaited instead of declared, including one after another.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
              <div class="flex flex-wrap gap-2">
                <Button size="sm" @click="runConfirm">await confirm()</Button>
                <Button size="sm" variant="secondary" @click="runPrompt">await prompt()</Button>
                <Button size="sm" variant="outline" @click="runFlow">prompt → confirm → alert</Button>
              </div>
              <div class="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm font-mono space-y-1 min-h-16">
                <p v-if="!log.length" class="text-gray-600">-</p>
                <p v-for="(entry, i) in log" :key="i" :class="i === 0 ? 'text-white' : 'text-gray-500'">
                  {{ entry }}
                </p>
              </div>
            </div>
          </section>

          <!-- Instances -->
          <DialogConfirm
            v-model="confirmOpen"
            :tone="tone"
            :actions="actions"
            title="Discard changes?"
            message="Your edits since the last save will be lost."
            :confirm-label="tone === 'destructive' ? 'Discard' : 'Continue'"
            @confirm="push(`confirm (${tone}): confirmed`)"
            @cancel="push(`confirm (${tone}): cancelled`)"
          />

          <DialogConfirm
            v-model="asyncOpen"
            tone="success"
            title="Publish this note?"
            message="The confirm button waits for the request to settle."
            confirm-label="Publish"
            :icon="PartyPopper"
            :on-confirm="saveToServer"
          />

          <DialogPrompt
            v-model="promptOpen"
            title="Set a nickname"
            message="Shown next to your comments."
            label="Nickname"
            :value="nickname"
            :schema="nicknameSchema"
            placeholder="2-16 characters"
            confirm-label="Save"
            @confirm="(value) => ((nickname = value), push(`prompt: \&quot;${value}\&quot;`))"
          />

          <DialogPrompt
            v-model="notesOpen"
            title="Add a note"
            label="Note"
            multiline
            :maxlength="200"
            placeholder="What happened?"
            @confirm="(value) => push(`note: ${value.length} chars`)"
          />

          <Dialog v-model="customOpen" size="lg">
            <div class="flex flex-col items-center gap-3 py-2">
              <div
                class="w-16 h-16 rounded-2xl bg-linear-to-br from-rose-500/30 to-orange-500/30 flex items-center justify-center"
              >
                <Trash2 :size="26" class="text-rose-300" />
              </div>
              <Text variant="title3" align="center">Empty the bin?</Text>
              <Text variant="footnote" color="secondary" align="center">
                12 items will be removed permanently. This dialog is entirely slot content, the
                shell only handles behaviour.
              </Text>
              <div class="w-full rounded-xl bg-gray-950 border border-gray-800 divide-y divide-gray-800 mt-1">
                <div v-for="item in ['Screenshot.png', 'Old draft.md', 'invoice-4821.pdf']" :key="item" class="px-3 py-2">
                  <Text variant="caption" color="tertiary">{{ item }}</Text>
                </div>
              </div>
            </div>

            <template #footer="{ close }">
              <div class="flex gap-2">
                <Button variant="ghost" full-width @click="close">Keep</Button>
                <Button variant="destructive" full-width @click="((customOpen = false), push('custom: emptied'))">
                  Empty bin
                </Button>
              </div>
            </template>
          </Dialog>
        </div>
      </DialogProvider>

      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>
        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre v-pre class="text-sm text-gray-300"><code>&lt;!-- Pre-built --&gt;
&lt;DialogConfirm
  v-model="open"
  tone="destructive"        &lt;!-- default | destructive | warning | success --&gt;
  actions="row"             &lt;!-- or "stacked" --&gt;
  title="Delete note?"
  message="This cannot be undone."
  confirm-label="Delete"
  :on-confirm="deleteNote"  &lt;!-- promise: button spins, rejects keep it open --&gt;
/&gt;

&lt;DialogPrompt v-model="open" label="Nickname" :schema="z.string().min(2)" multiline /&gt;

&lt;!-- Awaited, with &lt;DialogHost /&gt; mounted once at the app root --&gt;
const { alert, confirm, prompt } = useDialog()
if (await confirm({ title: 'Delete note?', tone: 'destructive' })) ...
const name = await prompt({ label: 'List name', required: true })   // string | null

&lt;!-- Your own UI; the shell keeps the behaviour --&gt;
&lt;Dialog v-model="open" size="lg" :dismissible="false"&gt;
  &lt;MyContent /&gt;
  &lt;template #footer="{ close }"&gt;&lt;Button @click="close"&gt;Done&lt;/Button&gt;&lt;/template&gt;
&lt;/Dialog&gt;

&lt;!-- Defaults live in packages/core/src/config/dialog.ts --&gt;
&lt;DialogProvider :config="{ size: 'lg', backdropBlur: 0, labels: { confirm: 'Yes' } }"&gt;</code></pre>
        </div>
      </section>
    </div>
  </div>
</template>
