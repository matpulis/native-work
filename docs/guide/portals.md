# Overlays & portals

`ActionSheet`, `Drawer`, `Dialog` and everything built on them render through a `<Teleport>`,
so an overlay is never trapped by an ancestor's `overflow` or stacking context. By default they
teleport to `<body>`.

## Redirecting them

Sometimes `<body>` is the wrong target, a device-frame preview, an embedded widget, a modal
that must clip its children. Point the portal somewhere else:

```ts
import { providePortalTarget } from '@nativework/core';

const screen = ref<HTMLElement | null>(null);
providePortalTarget(() => screen.value);   // every overlay below this component
```

```vue
<Dialog teleport-to="#preview" />          <!-- or per component -->
```

## The transform requirement

Overlays position themselves with `position: fixed`, which resolves against the **viewport** -
unless an ancestor establishes a containing block. Give the target a transform and fixed
children resolve against it instead:

```css
#preview {
  position: relative;
  overflow: hidden;
  transform: translateZ(0);   /* makes this the containing block for fixed children */
}
```

Without that, an overlay teleported into a container still covers the whole window.

## Sizing

Because a redirected overlay is sized against its container, the components use percentages
rather than viewport units, `ActionSheet` is `80%` of its container, not `80vh`. A sheet inside
a 400px preview is 320px tall, as you would expect.

## Stacking

Each overlay takes its `z-index` from config (`dialog.zIndex`, `Drawer`'s `zIndex` prop), so
layering is adjustable without editing components.

## A worked example

The playground renders the whole app inside a phone frame. Three lines make every sheet, drawer
and dialog stay inside the phone rather than covering the browser:

```ts
providePortalTarget(() => screenRef.value);
```

```css
.device-screen { transform: translateZ(0); overflow: hidden; }
```
