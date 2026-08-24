# useDialog

Promise-based dialogs, for when a template-level `<DialogConfirm>` is more ceremony than the
call deserves.

```vue
<!-- once, near the app root -->
<DialogHost />
```

```ts
const { alert, confirm, prompt } = useDialog();

await alert({ title: 'All set', message: 'Your changes are saved.', tone: 'success' });

if (await confirm({ title: 'Delete note?', tone: 'destructive', confirmLabel: 'Delete' })) {
  await remove();
}

const name = await prompt({ label: 'List name', value: 'Groceries', required: true });
if (name !== null) await rename(name);
```

| Call | Resolves |
| --- | --- |
| `alert(options)` | `void`, once acknowledged |
| `confirm(options)` | `true` on confirm, `false` on cancel or dismiss |
| `prompt(options)` | The entered string, or `null` if cancelled |

## Options

`alert` takes `title`, `message`, `tone`, `size`, `confirmLabel`, `icon`, `dismissible`.
`confirm` adds `cancelLabel` and `actions`. `prompt` adds the field options: `value`, `label`,
`placeholder`, `hint`, `schema`, `required`, `multiline`, `maxlength` and `type`.

## Chaining

Requests queue, so a flow reads top to bottom:

```ts
const name = await prompt({ title: 'Name your workspace', required: true });
if (name === null) return;

if (!(await confirm({ title: `Create "${name}"?`, tone: 'success' }))) return;

await create(name);
await alert({ title: 'Ready', message: `${name} is set up.`, tone: 'success' });
```

## How it works

The queue is module-level state, so any component can raise a dialog without prop drilling.
`<DialogHost />` renders it and resolves each promise as its dialog settles, keeping the entry
mounted long enough for the close transition to finish.

Inside a container? `<DialogHost teleport-to="#frame" />`, or set a
[portal target](/guide/portals) above it.
