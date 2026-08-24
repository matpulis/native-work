# useForm

The form controller. `<Form>` creates one for you; call it yourself when the state is needed
outside the template.

```ts
import { useForm } from '@nativework/core';

const form = useForm({
  schema,                       // a Zod object; issues route to fields by path
  initialValues: { email: '' },
  validateOn: 'blur',           // overrides the config for every field in this form
  revalidateOn: 'input',
  disabled: false,
  disableWhileSubmitting: true, // disables the controls while onSubmit runs
  onSubmit: async (values) => { await api.save(values) },
  onError: (errors) => {},      // submit blocked by validation
});
```

```vue
<Form :form="form">...</Form>
```

## State

| | |
| --- | --- |
| `values` | Reactive values object |
| `errors` | `{ [field]: message }` for fields currently in error |
| `touched` | `{ [field]: boolean }` |
| `isValid` | Computed, checks the schema and field schemas against current values |
| `isDirty` | Computed, values differ from the initial ones |
| `isSubmitting` | True while `onSubmit` is in flight |
| `submitCount` | Increments on every submit attempt |
| `disabled` | Computed, includes the submitting state |

## Methods

```ts
form.setValue(name, value);
form.setTouched(name, touched?);
form.setError(name, message?);      // pass undefined to clear
form.setErrors({ email: 'Taken' }); // replaces the whole error map
form.validateField(name);           // returns the message, does not set it
form.validate();                    // validates everything, sets errors, returns a boolean
form.reset(nextValues?);            // clears errors, touched and submitCount
await form.handleSubmit(event?);
```

## How validation resolves

For each field, in order:

1. The field's own `schema` prop, if it has one.
2. The form schema, matched by the first segment of the issue path.
3. The `required` fallback, using `messages.required` from the config.

Paths in the form schema with **no control mounted** still count, they block submission rather
than passing silently.

## Submitting

`handleSubmit` marks every registered field touched, runs `validate()`, and calls `onSubmit`
only if it passes. Failures call `onError` with a snapshot of the error map.

```ts
const form = useForm({
  schema,
  onSubmit: async (values) => {
    const result = await api.verify(values);
    if (!result.ok) form.setError('code', result.message);  // server-side error
  },
});
```

## Typing

`useForm` works with plain records. For end-to-end types, infer from the schema:

```ts
type Values = z.infer<typeof schema>;
const values = form.values as Values;
```
