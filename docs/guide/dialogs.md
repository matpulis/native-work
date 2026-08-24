# Dialogs

Three levels, depending on how much you want handed to you: a shell you fill yourself,
pre-built confirm and prompt dialogs, and promise-based helpers with no template at all.

## Pre-built

```vue
<DialogConfirm
  v-model="open"
  tone="destructive"
  title="Delete note?"
  message="This cannot be undone."
  confirm-label="Delete"
  :on-confirm="deleteNote"
/>
```

`tone` drives the icon, the accent and the confirm button: `default`, `destructive`, `warning`,
`success`. `actions` lays the buttons out in a `row` or `stacked`.

`onConfirm` may return a promise, the confirm button shows a spinner until it settles, closes
on resolve, and **stays open on reject** so the failure can be surfaced in place.

## Your own layout

`<Dialog>` on its own is just the shell: backdrop, transition, focus trap, Escape, scroll lock
and the ARIA wiring. Everything inside is yours.

```vue
<Dialog v-model="open" size="lg" :dismissible="false">
  <MyIllustration />
  <template #footer="{ close }">
    <Button variant="ghost" @click="close">Not now</Button>
    <Button @click="upgrade">Upgrade</Button>
  </template>
</Dialog>
```

The header is skipped entirely when neither `title` nor the `#title` slot is given, so a fully
custom dialog is just the default slot.

## Awaited

Mount `<DialogHost />` once near the app root and dialogs become ordinary async calls:

```ts
const { alert, confirm, prompt } = useDialog();

if (await confirm({ title: 'Delete note?', tone: 'destructive' })) {
  await remove();
}

const name = await prompt({ label: 'List name', required: true }); // string | null

await alert({ title: 'All set', tone: 'success' });
```

Requests queue, so flows chain naturally:

```ts
const name = await prompt({ title: 'Name your workspace', required: true });
if (name === null) return;
if (await confirm({ title: `Create "${name}"?`, tone: 'success' })) await create(name);
```

## Accessibility

- `role="dialog"`, or `alertdialog` when the tone is destructive.
- `aria-modal`, with `aria-labelledby` / `aria-describedby` wired to the title and description.
- Focus moves to `[data-autofocus]`, else the first control, else the panel; Tab cycles inside;
  focus returns to the trigger on close.
- Escape closes unless `close-on-escape` is off.

## Inside a container

Dialogs teleport to `<body>` by default. To keep them inside a frame or preview, see
[overlays & portals](/guide/portals).
