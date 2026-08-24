<script setup>
import { ref } from 'vue';
const scale = ref(1);
</script>

# Text & Heading

The type scale as components. Neither holds any styling of its own, both resolve everything
from the [typography config](/guide/configuration#typography-tokens), so changing the scale
changes every piece of text in the app.

<Demo title="The scale" :narrow="false">
  <div class="space-y-2">
    <Text variant="largeTitle">Large title</Text>
    <Text variant="title2">Title 2</Text>
    <Text variant="headline">Headline</Text>
    <Text variant="body">Body, the default, with pretty wrapping and optical tracking.</Text>
    <Text variant="footnote" color="secondary">Footnote in secondary</Text>
    <Text variant="caption" color="tertiary">Caption in tertiary</Text>
    <Text variant="overline">Overline</Text>
    <Text variant="mono">const scale = 1</Text>
  </div>
</Demo>

```vue
<Text variant="body">Body copy</Text>
<Text variant="footnote" color="secondary">Secondary footnote</Text>
```

Variants: `largeTitle`, `title1`, `title2`, `title3`, `headline`, `body`, `callout`, `subhead`,
`footnote`, `caption`, `caption2`, `overline`, `mono`.

## Dynamic Type

`scale` multiplies every size at once, the accessibility control users expect on a phone.

<Demo title="Drag to rescale everything below">
  <div class="space-y-3">
    <input v-model.number="scale" type="range" min="0.8" max="1.6" step="0.05" class="w-full accent-blue-500" />
    <TypographyProvider :scale="scale">
      <div class="space-y-1">
        <Text variant="title3">Scaled at {{ scale.toFixed(2) }}×</Text>
        <Text variant="footnote" color="secondary">Every variant moves together.</Text>
      </div>
    </TypographyProvider>
  </div>
</Demo>

```vue
<TypographyProvider :scale="1.2">...</TypographyProvider>
```

## Headings

`<Heading :level>` renders the matching element *and* the variant the config maps it to, so
semantics and appearance stay in step.

<Demo title="Levels 1 to 4" :narrow="false">
  <div class="space-y-1">
    <Heading :level="1">Heading level 1</Heading>
    <Heading :level="2">Heading level 2</Heading>
    <Heading :level="3">Heading level 3</Heading>
    <Heading :level="4">Heading level 4</Heading>
  </div>
</Demo>

## Per-element options

<Demo title="Truncation, clamping, numerics" :narrow="false">
  <div class="space-y-3">
    <Text truncate>Truncated with an ellipsis when it runs out of room, however long it is.</Text>
    <Text :lines="2">Clamped to two lines. Native apps get their character from restraint: one type scale, a handful of weights, and consistent optical tracking throughout the whole interface.</Text>
    <Text numeric weight="medium">1,204.55 · 0,918.30 · 7,777.01</Text>
    <Text italic color="accent">Italic, accented</Text>
    <Text align="center" color="success">Centred</Text>
  </div>
</Demo>

```vue
<Text truncate />                 <!-- one line, ellipsis -->
<Text :lines="2" />               <!-- clamp; wins over truncate -->
<Text numeric />                  <!-- tabular figures, so numbers stop jittering -->
<Text :size="26" :tracking="-0.03" family="serif" color="#f0abfc" />
```

::: tip Selection
Text is **not selectable** by default, because native body text is not. Add `selectable` where
it should be.
:::

<ApiTable name="Text" />

## Heading

<ApiTable name="Heading" />
