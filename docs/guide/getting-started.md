# Getting started

`@nativework/core` is a Vue 3 component framework for building **native-like mobile experiences
with web technology**: the kind of app you ship inside [Capacitor](/guide/capacitor), Ionic or
a PWA, where a webview has to pass for a native app.

It is a plain Vue library: no native modules, no build plugin, nothing beyond Vue at runtime.

## Install

::: code-group

```bash [pnpm]
pnpm add @nativework/core
```

```bash [npm]
npm install @nativework/core
```

```bash [yarn]
yarn add @nativework/core
```

:::

### Peer dependencies

| Package | Version | Needed for |
| --- | --- | --- |
| `vue` | `^3.5` | always |
| `zod` | `^4` | schema validation (the form kit works without it) |
| `vue-router` | `^4` | only `RouterTransition` and `useNavigation` |

`lucide-vue-next` installs automatically; the components use it for their icons.

## Set up

Import the stylesheet once, at your app entry:

```ts
// main.ts
import { createApp } from 'vue';
import App from './App.vue';
import '@nativework/core/style.css';

createApp(App).mount('#app');
```

Then import components where you need them. Everything is tree-shakeable, so you only ship
what you use:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { ActionSheet, Button, TextField } from '@nativework/core';

const open = ref(false);
const email = ref('');
</script>

<template>
  <Button @click="open = true">Open sheet</Button>

  <ActionSheet v-model="open" mode="content">
    <div class="p-4">
      <TextField v-model="email" label="Email" type="email" clearable />
    </div>
  </ActionSheet>
</template>
```

## A first screen

Most screens are a scroll container with a sticky header. Two things matter for the components
to behave:

```vue
<template>
  <!-- Own your scroller: gesture components look for the nearest scrollable ancestor -->
  <div class="h-screen overflow-y-auto">
    <header class="sticky top-0">...</header>

    <PullToRefresh :on-refresh="load">
      <Reorder v-model="items" item-key="id">
        <template #default="{ item }">
          <Row :item="item" />
        </template>
      </Reorder>
    </PullToRefresh>
  </div>
</template>
```

1. **A real scroll container.** `PullToRefresh` and `Reorder` both walk up to the nearest
   scrollable ancestor, for edge auto-scroll and for knowing when you are at the top.
2. **Height, not min-height.** A screen that grows past the viewport without its own scroller
   cannot be pulled or dragged predictably.

## Optional, but recommended

```vue
<!-- Enables the promise-based alert/confirm/prompt helpers. Mount once. -->
<DialogHost />
```

```ts
// Set the type scale and control defaults for the whole app, reactively.
provideTypography(() => ({ scale: uiScale.value }));
provideFormConfig(() => ({ size: 'lg' }));
```

## Where to next

- **[Using with Capacitor](/guide/capacitor)** for safe areas, haptics and the back button.
- **[Forms & validation](/guide/forms)**, the part most apps spend their time in.
- **[Configuration](/guide/configuration)** to make it look like your app instead of the default.
- **[All components](/components/)**, the full list with live examples.
