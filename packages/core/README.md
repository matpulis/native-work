<p align="center">
  <img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/banner.svg" alt="@nativework/core" width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@nativework/core"><img alt="npm" src="https://img.shields.io/npm/v/@nativework/core?color=2563eb&label=npm"></a>
  <a href="https://bundlephobia.com/package/@nativework/core"><img alt="bundle size" src="https://img.shields.io/bundlephobia/minzip/@nativework/core?color=22c55e&label=min%2Bgzip"></a>
  <img alt="types" src="https://img.shields.io/badge/types-included-3178c6">
  <a href="https://github.com/matpulis/native-work/blob/main/LICENSE"><img alt="license" src="https://img.shields.io/npm/l/@nativework/core?color=64748b"></a>
</p>

# @nativework/core

A Vue 3 component framework for building **native-like mobile experiences with web
technology**: gesture-driven sheets and drawers, reorderable lists, pull-to-refresh, a
Zod-validated form kit, date and time pickers, and dialogs.

It is a plain Vue library with no native dependencies, which makes it a natural fit for
**[Capacitor](https://matpulis.github.io/native-work/guide/capacitor)**, Ionic or an installed PWA.
It works just as well in a browser tab.

**[📖 Documentation](https://matpulis.github.io/native-work/)** ·
**[🎮 Playground](https://matpulis.github.io/native-work/playground/)**

- **Gestures, not approximations.** Drag, long-press, fling and rubber-band behaviour built on
  pointer and touch events, with haptics where the platform allows.
- **Webview-ready.** Safe areas, the hardware back button, keyboard insets and iOS's missing
  vibrate API are all accounted for.
- **Three config objects** drive the type scale, every form control and every dialog. Override
  them globally or per subtree, reactively.
- **Validation is built in.** Any control takes a Zod schema, standalone or inside a form.
- **Typed all the way through.** ESM and CJS, tree-shakeable, and no preflight forced on your
  app.

<table>
  <tr>
    <td width="33%"><img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/forms.png" alt="Form controls with validation" /></td>
    <td width="33%"><img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/pickers.png" alt="Date picker in a bottom sheet" /></td>
    <td width="33%"><img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/dialog.png" alt="Destructive confirm dialog" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Forms</b>: Zod-validated controls</sub></td>
    <td align="center"><sub><b>Pickers</b>: calendar and wheel</sub></td>
    <td align="center"><sub><b>Dialogs</b>: pre-built and custom</sub></td>
  </tr>
  <tr>
    <td><img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/reorder.png" alt="Drag to reorder a list" /></td>
    <td><img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/pin.png" alt="Grouped PIN input" /></td>
    <td><img src="https://raw.githubusercontent.com/matpulis/native-work/main/docs/public/media/typography.png" alt="Type scale" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Reorder</b>: drag, auto-scroll, keyboard</sub></td>
    <td align="center"><sub><b>PinInput</b>: grouped codes</sub></td>
    <td align="center"><sub><b>Typography</b>: one type scale</sub></td>
  </tr>
</table>

```bash
pnpm add @nativework/core      # or npm install / yarn add
```

## Requirements

| Package | Version | Needed for |
| --- | --- | --- |
| `vue` | `^3.5` | required |
| `zod` | `^4` | only if you validate with schemas |
| `vue-router` | `^4` | only for `RouterTransition` and `useNavigation` |

`lucide-vue-next` comes as a dependency; the components use it for their icons.

## Getting started

```ts
// main.ts
import '@nativework/core/style.css';
```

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

### Styles

`@nativework/core/style.css` ships the utilities the components use plus their scoped styles.
It deliberately **excludes** Tailwind's preflight, so it will not reset your app.

Already on Tailwind v4 and would rather generate the utilities yourself? Skip the stylesheet
and point Tailwind at the package instead:

```css
@import "tailwindcss";
@source "../node_modules/@nativework/core/dist";
```

## Components

**Overlays:** `Dialog`, `DialogConfirm`, `DialogPrompt`, `DialogHost`, `DialogActions`,
`ActionSheet`, `Drawer`, `PickerSheet`

**Gestures & motion:** `Reorder`, `PullToRefresh`, `RouterTransition`

**Typography:** `Text`, `Heading`

**Forms:** `Form`, `TextField`, `TextArea`, `ToggleSwitch`, `RadioGroup`, `Radio`, `Slider`,
`PinInput`, `FieldShell`

**Date & time:** `DatePicker`, `TimePicker`, `DateTimePicker`, `Calendar`, `TimeWheel`

**Providers:** `TypographyProvider`, `FormsProvider`, `DialogProvider`

**Other:** `Button`

## Forms

Every control works three ways: bound to a form by `name`, standalone with `v-model` and its
own schema, or fully controlled.

```vue
<script setup lang="ts">
import { z } from 'zod';
import { Button, Form, TextField, ToggleSwitch } from '@nativework/core';

const schema = z.object({
  email: z.email('Enter a valid email'),
  // false is a legitimate value, so "required" cannot express must-accept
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

Own the controller when you need the state outside the template:

```ts
import { useForm } from '@nativework/core';

const form = useForm({ schema, initialValues, onSubmit });
// form.values / errors / touched / isValid / isDirty / isSubmitting / submitCount
// form.setValue() setError() validate() validateField() reset() handleSubmit()
```

`form.setError('code', 'That code is not right')` puts a server-side failure back on a field.
Schema-level rules land on the right control too: a `.refine()` with `path: ['party']` shows
its message on the `party` field.

No form at all:

```vue
<TextField v-model="handle" :schema="z.string().min(3)" validate-on="input" />
```

Validation timing resolves **field prop → form → config**, defaulting to validate on blur and
then re-check on every keystroke once a field has spoken up.

## Dialogs

Three levels, depending on how much you want handed to you.

```vue
<!-- Pre-built -->
<DialogConfirm
  v-model="open"
  tone="destructive"        // default | destructive | warning | success
  actions="row"             // or "stacked"
  title="Delete note?"
  message="This cannot be undone."
  :on-confirm="deleteNote"  // promise: the button spins; a rejection keeps it open
/>

<!-- Your own layout; the shell keeps backdrop, focus trap, escape and scroll lock -->
<Dialog v-model="open" size="lg">
  <MyContent />
  <template #footer="{ close }"><Button @click="close">Done</Button></template>
</Dialog>
```

Awaited, with a single `<DialogHost />` mounted near the app root:

```ts
const { alert, confirm, prompt } = useDialog();

if (await confirm({ title: 'Delete note?', tone: 'destructive' })) await remove();
const name = await prompt({ label: 'List name', required: true }); // string | null
```

## Configuration

Nothing is hardcoded per component. Sizes, radii, colors, validation timing, haptics, the type
scale and the calendar/wheel metrics all come from three config objects.

```ts
import { provideTypography, provideFormConfig, provideDialogConfig } from '@nativework/core';

// App.vue setup, reactive, applies everywhere
provideTypography(() => ({ scale: uiScale.value, defaults: { family: 'rounded' } }));
provideFormConfig(() => ({ size: 'lg', variant: 'outlined', validateOn: 'input' }));
provideDialogConfig(() => ({ backdropBlur: 0, labels: { confirm: 'Yes' } }));
```

```vue
<!-- Or scope it; nested providers merge onto their parent -->
<TypographyProvider :scale="1.2">...</TypographyProvider>
<FormsProvider :config="{ datetime: { use24Hour: true, weekStart: 0 } }">...</FormsProvider>
```

Import the defaults (`typography`, `forms`, `dialog`) to read or extend them.

**`scale`** is the Dynamic Type hook: one number resizes every piece of text. **`selectable`**
defaults to `false`, because native body text doesn't select, opt in per element.

## Overlays inside a container

Sheets, drawers and dialogs teleport to `<body>` by default. To keep them inside a container -
a device frame, a modal, an embedded preview, point the portal at it and give that element a
`transform`, so `position: fixed` resolves against it:

```ts
providePortalTarget(() => screenEl.value); // or per component: <Dialog teleport-to="#frame">
```

## Composables

`useForm`, `useField`, `useFormConfig`, `useControlBox`, `useTypography`, `useDialog`,
`useDialogConfig`, `usePortalTarget`, `useNavigation`, `useNativeTransition`, plus local-time
date helpers: `toISODate`, `toISOTime`, `toISODateTime`, `parseISODate`, `parseISODateTime`,
`buildMonth`, `weekdayLabels`, `monthLabel`, `formatDate`, `localeUses24Hour`, `isSameDay`,
`startOfDay`, `addMonths`, `clampDate`.

The date helpers format by hand in local time, `toISOString()` shifts the date across midnight
for anyone off UTC, which is the classic date-picker off-by-one.

## TypeScript

Types ship with the package. They re-export from `.vue` modules, which resolves out of the box
with `vue-tsc` / the Vue language server, the normal Vue setup. A plain `tsc` build needs
`"allowArbitraryExtensions": true`.

## Development

This package lives in a workspace alongside a playground app:

```bash
pnpm install
pnpm dev          # playground, resolving this package from source
pnpm build:lib    # build the package into packages/core/dist
```

## License

MIT © Matthew Pulis
