# Styling

The components ship their own stylesheet and their own dark, iOS-leaning defaults. Nothing is
injected into your app that you did not ask for.

## The stylesheet

```ts
import '@nativework/core/style.css';
```

It contains the utilities the components use plus their scoped styles, and deliberately
**excludes Tailwind's preflight**. A component library has no business resetting your
application's margins, headings and form elements.

### Already using Tailwind v4?

Skip the stylesheet and let your own build generate the utilities instead:

```css
@import "tailwindcss";
@source "../node_modules/@nativework/core/dist";
```

That way there is one copy of the utility layer rather than two.

## How the components are styled

Two mechanisms, deliberately:

| Mechanism | Used for |
| --- | --- |
| **Inline styles from config tokens** | Anything a consumer might want to change: sizes, radii, colors, durations, type |
| **Utility classes** | Layout only, flex, gap, positioning |

That means restyling happens in [configuration](/guide/configuration), not by fighting
specificity. There is no `!important` to out-rank and no deep selector to guess at.

## Overriding a single instance

Most components accept class props for their significant elements:

```vue
<Reorder item-class="my-row" active-class="ring-2 ring-blue-500" container-class="flex gap-3" />
<Dialog panel-class="my-panel" backdrop-class="my-backdrop" />
<ActionSheet panel-class="rounded-t-3xl" overlay-class="bg-black/70" />
<PinInput class="mx-auto" />
```

Class attributes also fall through to the root element, since the components have a single
root, so `class="mt-4"` works on any of them.

## Dark and light

The defaults are dark: `#111827` fields on a `#030712` background. There is no theme switch,
because the config *is* the theme:

```ts
provideFormConfig(() => ({
  colors: {
    field: '#ffffff',
    fieldDisabled: '#f3f4f6',
    border: '#d1d5db',
    text: '#111827',
    placeholder: '#9ca3af',
  },
}));

provideTypography(() => ({ colors: { primary: '#111827', secondary: '#4b5563' } }));
provideDialogConfig(() => ({ colors: { panel: '#ffffff', title: '#111827', body: '#4b5563' } }));
```

Drive those from a `ref` and the whole app switches at runtime.

## Fonts

The type scale resolves its family from the typography config, which defaults to the platform
UI font, the reason text looks native on each device:

```ts
provideTypography(() => ({
  fonts: { sans: '"Inter var", system-ui, sans-serif' },
}));
```

Set `rounded` for the SF-Rounded-style faces, `serif` and `mono` likewise. See
[configuration](/guide/configuration) for the full token list.
