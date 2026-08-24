# Configuration

Nothing is hardcoded per component. Three config objects drive the whole library, and each one
can be overridden globally or per subtree, reactively.

| Config | Drives | Provider |
| --- | --- | --- |
| `typography` | The type scale, families, weights, text colors, Dynamic Type `scale` | `provideTypography` / `<TypographyProvider>` |
| `forms` | Every control: sizes, radii, colors, validation timing, haptics, date-picker metrics | `provideFormConfig` / `<FormsProvider>` |
| `dialog` | Dialog sizes, backdrop, tones, durations, default button labels | `provideDialogConfig` / `<DialogProvider>` |

## Global

Call the provider in your root component's `setup`. Pass a getter and it stays reactive:

```ts
// App.vue
import { provideTypography, provideFormConfig } from '@nativework/core';

const uiScale = ref(1);

provideTypography(() => ({ scale: uiScale.value, defaults: { family: 'rounded' } }));
provideFormConfig(() => ({ size: 'lg', variant: 'outlined', validateOn: 'input' }));
```

## Per subtree

Providers nest and **merge onto their parent**, so a region can differ without repeating the
whole config:

```vue
<FormsProvider :config="{ size: 'sm', colors: { accent: '#22c55e' } }">
  <CompactForm />
</FormsProvider>
```

## Per component

Props always win over config:

```vue
<TextField size="sm" variant="plain" validate-on="submit" />
```

The resolution order is **prop → nearest provider → parent provider → file default**.

## Reading the defaults

```ts
import { typography, forms, dialog } from '@nativework/core';

console.log(forms.sizes.md.minHeight); // 44
```

Merging helpers are exported too (`mergeTypography`, `mergeForms`, `mergeDialog`) if you need
to compute a config yourself, the demo's live config panels use them to show the resolved
values.

## Typography tokens

```ts
{
  scale: 1,              // multiplies every size, the Dynamic Type hook
  smoothing: true,
  fonts:    { sans, rounded, serif, mono },
  weights:  { regular: 400, medium: 500, semibold: 600, bold: 700, heavy: 800 },
  colors:   { primary, secondary, tertiary, quaternary, inverted, accent, success, warning, danger },
  variants: { largeTitle, title1, title2, title3, headline, body, callout,
              subhead, footnote, caption, caption2, overline, mono },
  headings: { 1: 'largeTitle', 2: 'title1', ... },   // what <Heading :level> maps to
  defaults: { variant, family, weight, color, selectable },
}
```

Each variant carries `size`, `weight`, `leading`, `tracking`, and optionally `family`, `color`,
`transform`, `wrap`, `as` and `class`. Sizes and leading follow the iOS text styles.

::: tip Dynamic Type
`scale` is one number that resizes every piece of text in the app, the accessibility hook
users expect on a phone.
:::

::: tip Selectable
`defaults.selectable` is `false`, because native body text does not select. Opt in per element
with `<Text selectable>`, or flip the default.
:::

## Form tokens

```ts
{
  size: 'md',            // sm | md | lg
  variant: 'filled',     // filled | outlined | plain
  sizes: { sm|md|lg: { minHeight, paddingX, paddingY, radius, gap,
                       font, labelFont, messageFont,
                       switchWidth, switchHeight, switchPadding,
                       radioSize, trackHeight, thumbSize } },
  colors: { field, fieldFocus, fieldDisabled, border, borderFocus, borderError,
            ring, ringError, text, placeholder, accent, error, track, trackOn, thumb },
  borderWidth: 1, ringWidth: 3, duration: 200, haptics: true,
  validateOn: 'blur', revalidateOn: 'input',
  showRequiredMarker: true, requiredMarker: '*',
  messages: { required: 'This field is required' },
  datetime: { locale, weekStart, cellSize, wheelItemHeight, wheelVisibleItems,
              minuteStep, use24Hour, hapticOnScroll, dateFormat, timeFormat },
}
```

## Dialog tokens

```ts
{
  size: 'md',            // sm | md | lg | full
  sizes: { sm|md|lg|full: { width, radius, padding, gap } },
  colors: { panel, border, backdrop, title, body, separator,
            default, destructive, warning, success },
  backdropBlur: 6, duration: 220, enterScale: 1.08,
  dismissible: true, closeOnEscape: true, lockScroll: true,
  haptics: true, zIndex: 60,
  labels: { confirm: 'OK', cancel: 'Cancel', dismiss: 'Close' },
}
```

## Editing the source defaults

If you are vendoring the library, the three files are the only place to look:

```
packages/core/src/config/typography.ts
packages/core/src/config/forms.ts
packages/core/src/config/dialog.ts
```
