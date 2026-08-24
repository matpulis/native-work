# usePortalTarget

Where overlays teleport to. `ActionSheet`, `Drawer` and `Dialog` all resolve their target
through this, defaulting to `<body>`.

```ts
import { providePortalTarget, usePortalTarget } from '@nativework/core';

// Everything below this component teleports into the element
const screen = ref<HTMLElement | null>(null);
providePortalTarget(() => screen.value);
```

```ts
// Inside a component that teleports
const target = usePortalTarget(() => props.teleportTo);  // prop → provider → 'body'
```

## Why

An overlay portals out of its parent so it cannot be trapped by `overflow` or a stacking
context. But sometimes `<body>` is the wrong destination: a device-frame preview, an embedded
widget, a modal that must clip its children.

## The transform requirement

Overlays use `position: fixed`, which resolves against the viewport unless an ancestor
establishes a containing block. Give the target a transform:

```css
#preview { position: relative; overflow: hidden; transform: translateZ(0); }
```

Without it, a teleported overlay still covers the whole window. With it, the overlay is
positioned and clipped by the container, which is how the demos on these pages keep their
sheets inside the card.

More detail in [overlays & portals](/guide/portals).
