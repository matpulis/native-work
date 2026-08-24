<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button, Heading, mergeTypography, Text, typography, TypographyProvider, useNavigation, type ColorToken, type FontToken, type TypographyOverrides, type VariantToken } from '@nativework/core';
import { ChevronLeft } from 'lucide-vue-next';

const { back } = useNavigation();

/* The playground writes into a config override, nothing below styles itself. */
const scale = ref(1);
const family = ref<FontToken>('sans');
const bodyWeight = ref<'regular' | 'medium' | 'semibold'>('regular');
const primary = ref('#ffffff');

const overrides = computed<TypographyOverrides>(() => ({
  scale: scale.value,
  defaults: { family: family.value },
  colors: { primary: primary.value },
  variants: { body: { weight: bodyWeight.value } },
}));

/** Same merge the provider does, so the spec readout matches what's rendered. */
const live = computed(() => mergeTypography(typography, overrides.value));

const variantNames = computed(() => Object.keys(live.value.variants) as VariantToken[]);
const colorNames = Object.keys(typography.colors) as ColorToken[];
const families: FontToken[] = ['sans', 'rounded', 'serif', 'mono'];
const swatches = ['#ffffff', '#fde68a', '#a5b4fc', '#6ee7b7'];

const sample = 'The quick brown fox jumps over the lazy dog';
const paragraph =
  'Native apps get their character from restraint: one type scale, a handful of weights, and consistent optical tracking. Everything on this screen reads from a single config file.';

function specOf(name: VariantToken) {
  const v = live.value.variants[name];
  const weight = typeof v.weight === 'number' ? v.weight : live.value.weights[v.weight];
  return `${Math.round(v.size * live.value.scale)}px · ${weight} · ${v.leading} · ${v.tracking}em`;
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
        <h1 class="text-lg font-semibold text-white">Typography</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <!-- Central config playground -->
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Central config</h2>
        <p class="text-gray-500 text-sm">
          These controls write to one config object. Every sample below re-renders from it, no
          per-element styling anywhere on this screen.
        </p>
        <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-4">
          <label class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-20 shrink-0">Scale</span>
            <input v-model.number="scale" type="range" min="0.8" max="1.6" step="0.05" class="flex-1 accent-blue-500" />
            <span class="text-xs text-gray-500 tabular-nums w-10 text-right">{{ scale.toFixed(2) }}×</span>
          </label>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-20 shrink-0">Family</span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="f in families"
                :key="f"
                class="px-3 py-1.5 rounded-lg text-sm border transition-colors"
                :class="family === f ? 'bg-blue-500/20 border-blue-500/40 text-blue-200' : 'bg-gray-950 border-gray-800 text-gray-400'"
                @click="family = f"
              >
                {{ f }}
              </button>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-20 shrink-0">Body</span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="w in (['regular', 'medium', 'semibold'] as const)"
                :key="w"
                class="px-3 py-1.5 rounded-lg text-sm border transition-colors"
                :class="bodyWeight === w ? 'bg-blue-500/20 border-blue-500/40 text-blue-200' : 'bg-gray-950 border-gray-800 text-gray-400'"
                @click="bodyWeight = w"
              >
                {{ w }}
              </button>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-20 shrink-0">Primary</span>
            <div class="flex gap-2">
              <button
                v-for="c in swatches"
                :key="c"
                class="w-8 h-8 rounded-lg border-2 transition-transform"
                :class="primary === c ? 'border-blue-400 scale-110' : 'border-gray-700'"
                :style="{ backgroundColor: c }"
                :aria-label="c"
                @click="primary = c"
              />
            </div>
          </div>
        </div>
      </section>

      <TypographyProvider :config="overrides">
        <div class="space-y-8">
          <!-- The scale, listed from the config itself -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Type scale</h2>
            <div class="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
              <div v-for="name in variantNames" :key="name" class="p-4 space-y-1">
                <div class="flex items-baseline justify-between gap-3">
                  <code class="text-xs text-blue-300">{{ name }}</code>
                  <span class="text-xs text-gray-600 tabular-nums shrink-0">{{ specOf(name) }}</span>
                </div>
                <Text :variant="name" truncate>{{ sample }}</Text>
              </div>
            </div>
          </section>

          <!-- Semantic headings -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Headings</h2>
            <p class="text-gray-500 text-sm">
              <code class="text-gray-400">&lt;Heading :level&gt;</code> renders the matching element
              and the variant the config maps it to.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
              <Heading v-for="l in ([1, 2, 3, 4, 5, 6] as const)" :key="l" :level="l">
                Heading level {{ l }}
              </Heading>
            </div>
          </section>

          <!-- Colors -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Color tokens</h2>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 grid grid-cols-2 gap-3">
              <div v-for="c in colorNames" :key="c">
                <Text variant="caption2" color="quaternary">{{ c }}</Text>
                <Text variant="callout" :color="c">Aa, {{ c }}</Text>
              </div>
            </div>
          </section>

          <!-- Per-element controls -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              Per-element overrides
            </h2>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5">
              <div class="space-y-1">
                <Text variant="overline">overline · tracking + uppercase</Text>
                <Text variant="body" :lines="2">{{ paragraph }}</Text>
                <Text variant="caption">lines=2 clamps, and body uses text-wrap: pretty</Text>
              </div>

              <div class="space-y-1">
                <Text variant="footnote" color="tertiary">truncate</Text>
                <Text truncate>{{ paragraph }}</Text>
              </div>

              <div class="space-y-1">
                <Text variant="footnote" color="tertiary">numeric, tabular figures</Text>
                <Text numeric weight="medium">1,204.55 · 0,918.30 · 7,777.01</Text>
              </div>

              <div class="space-y-1">
                <Text variant="footnote" color="tertiary">weight, color, italic, align</Text>
                <Text weight="bold" color="accent">weight="bold" color="accent"</Text>
                <Text italic color="secondary">italic secondary</Text>
                <Text align="center" color="success">centered</Text>
              </div>

              <div class="space-y-1">
                <Text variant="footnote" color="tertiary">selectable, try to select each</Text>
                <Text>Not selectable, the way native body text behaves</Text>
                <Text selectable color="accent">Selectable, opted in per element</Text>
              </div>

              <div class="space-y-1">
                <Text variant="footnote" color="tertiary">raw values still work</Text>
                <Text :size="26" :tracking="-0.03" family="serif" color="#f0abfc">
                  size, tracking and family, inline
                </Text>
              </div>

              <div class="space-y-1">
                <Text variant="footnote" color="tertiary">mono</Text>
                <Text variant="mono">const scale = {{ scale.toFixed(2) }}</Text>
              </div>
            </div>
          </section>

          <!-- Nested provider -->
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              Scoped override
            </h2>
            <p class="text-gray-500 text-sm">
              Providers nest and merge, so one region can differ without touching the rest.
            </p>
            <TypographyProvider
              :config="{ defaults: { family: 'rounded', color: 'accent' }, variants: { body: { weight: 'semibold' } } }"
            >
              <div class="bg-gray-900 border border-blue-500/30 rounded-xl p-4 space-y-1">
                <Text variant="title3">Rounded, accented subtree</Text>
                <Text>Inherits the scale above, overrides family, color and body weight.</Text>
              </div>
            </TypographyProvider>
          </section>
        </div>
      </TypographyProvider>

      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>
        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre v-pre class="text-sm text-gray-300"><code>// 1. Edit src/config/typography.ts, the source of truth for the whole app.

// 2. Or override at runtime, app-wide, in App.vue:
import { provideTypography } from '@/composables/useTypography'
provideTypography(() =&gt; ({ scale: uiScale.value, defaults: { family: 'rounded' } }))

// 3. Or scope it to a subtree in a template:
&lt;TypographyProvider :scale="1.2" :config="{ colors: { primary: '#fde68a' } }"&gt;
  &lt;Text&gt;...&lt;/Text&gt;
&lt;/TypographyProvider&gt;

&lt;!-- Components --&gt;
&lt;Heading :level="1"&gt;Large title&lt;/Heading&gt;
&lt;Text variant="body"&gt;Body copy&lt;/Text&gt;
&lt;Text
  variant="footnote"
  as="span"
  weight="semibold"      &lt;!-- token or number --&gt;
  color="secondary"      &lt;!-- token or raw CSS color --&gt;
  family="mono"
  :size="15"             &lt;!-- px, still multiplied by scale --&gt;
  :leading="1.4"
  :tracking="-0.01"
  align="center"
  transform="uppercase"
  wrap="balance"
  italic
  numeric                &lt;!-- tabular figures --&gt;
  truncate
  :lines="2"             &lt;!-- clamp; wins over truncate --&gt;
  selectable
/&gt;</code></pre>
        </div>
      </section>
    </div>
  </div>
</template>
