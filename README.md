<p align="center">
  <img src="docs/public/media/banner.svg" alt="nativework" width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@nativework/core"><img alt="npm" src="https://img.shields.io/npm/v/@nativework/core?color=2563eb&label=npm"></a>
  <a href="https://matpulis.github.io/native-work/"><img alt="docs" src="https://img.shields.io/badge/docs-live-3b82f6"></a>
  <a href="https://matpulis.github.io/native-work/playground/"><img alt="playground" src="https://img.shields.io/badge/playground-try%20it-a78bfa"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-64748b"></a>
</p>

# nativework

A Vue 3 component framework for building **native-like mobile experiences with web technology**.
The components handle the parts that are hard to get right in a webview, so an app built with
them feels like an app rather than a website in a shell.

It is a plain Vue library with no native dependencies, which makes it a natural fit for
**Capacitor**, Ionic or an installed PWA. It works just as well in a browser tab.

**[Documentation](https://matpulis.github.io/native-work/)** ·
**[Playground](https://matpulis.github.io/native-work/playground/)** ·
**[npm](https://www.npmjs.com/package/@nativework/core)**

## Install

```bash
pnpm add @nativework/core
```

```ts
import { Button, TextField, DatePicker } from '@nativework/core';
import '@nativework/core/style.css';
```

```vue
<script setup lang="ts">
import { z } from 'zod';
import { Button, Form, TextField, ToggleSwitch } from '@nativework/core';

const schema = z.object({
  email: z.email('Enter a valid email'),
  terms: z.literal(true, { message: 'Accept the terms' }),
});
</script>

<template>
  <Form :schema="schema" @submit="save">
    <template #default="{ isValid, isSubmitting }">
      <TextField name="email" label="Email" required />
      <ToggleSwitch name="terms" label="Accept the terms" required />
      <Button type="submit" :disabled="!isValid" :loading="isSubmitting">Save</Button>
    </template>
  </Form>
</template>
```

## What's in it

| Area | Components |
| --- | --- |
| Overlays | `Dialog`, `DialogConfirm`, `DialogPrompt`, `ActionSheet`, `Drawer` |
| Gestures | `Reorder`, `PullToRefresh`, `RouterTransition` |
| Typography | `Text`, `Heading` |
| Forms | `Form`, `TextField`, `TextArea`, `ToggleSwitch`, `RadioGroup`, `Slider`, `PinInput` |
| Date & time | `DatePicker`, `TimePicker`, `DateTimePicker`, `Calendar`, `TimeWheel` |

- **Gestures, not approximations.** Long-press and drag, momentum, rubber-banding, auto-scroll
  and haptics, built on pointer and touch events.
- **Validation is built in.** Every control takes a Zod schema, standalone or bound to a form,
  with cross-field rules and server errors landing on the right field.
- **Three config objects** drive the type scale, every form control and every dialog. Override
  them globally or per subtree, reactively, without touching a component.
- **Keyboard equivalents** for every gesture, with live-region announcements where it matters.

Full API, live demos and guides are in the
[documentation](https://matpulis.github.io/native-work/).

## Repository layout

```
packages/core/   the library published as @nativework/core
playground/      demo app; consumes the package through its public entry point
docs/            VitePress documentation site, with live component demos
```

## Development

```bash
git clone https://github.com/matpulis/native-work.git
cd native-work
pnpm install

pnpm dev              # playground at localhost:5173
pnpm dev:docs         # documentation site
pnpm build            # library, playground and docs
pnpm typecheck        # every package
```

Requires **Node 20+** and **pnpm 10+**.

The playground and the docs both resolve `@nativework/core` to the library **source** through a
Vite alias, so edits hot-reload. They still import through the package's public entry point, so
if something isn't exported from `packages/core/src/index.ts` they break exactly the way a
consumer's app would.

### Where things go

| Change | Lives in |
| --- | --- |
| A component, composable or config token | `packages/core/src` (it ships) |
| A demo screen, the device frame, touch emulation | `playground/src` (never ships) |
| A documentation page | `docs/` (API tables are generated, prose is not) |

Component props, events and slots in the docs are generated from the source by
`docs/scripts/generate-api.mjs`, which runs on every docs build. Add a prop with a doc comment
and it shows up in the table, with no second copy to keep in step.

## Contributing

Issues and pull requests are welcome. Please run `pnpm typecheck` and `pnpm build` before
opening one, and keep new components consistent with the existing ones: styling from the config
objects, validation through `useField`, and a keyboard path for every gesture.

## License

MIT
