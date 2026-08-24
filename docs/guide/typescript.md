# TypeScript

The package ships its own declarations, there is no `@types/` package to install.

## Consuming the types

```ts
import type {
  // form kit
  FormApi, FormValues, FieldProps, UseFormOptions,
  ControlSize, ControlVariant, ValidateTrigger,
  // typography
  TypographyConfig, VariantToken, ColorToken, FontToken, WeightToken,
  // dialogs
  DialogTone, DialogSize, ConfirmOptions, PromptOptions,
  // components
  SliderValue, CalendarValue, PinMode, PullEdge, DrawerSide,
} from '@nativework/core';
```

Component prop types are exported where they are useful:

```ts
import type { DialogProps, DialogConfirmProps, PinInputProps, ReorderProps } from '@nativework/core';
```

## Generic components

`Reorder` is generic over the item type, so the slot is typed from your array:

```vue
<Reorder v-model="tracks" item-key="id">
  <template #default="{ item }">
    <!-- item is Track, not any -->
    <p>{{ item.title }}</p>
  </template>
</Reorder>
```

## Typed form values

`useForm` works with plain records. For end-to-end inference, infer from the schema:

```ts
const schema = z.object({ email: z.string(), age: z.number() });
type Values = z.infer<typeof schema>;

const form = useForm({ schema, initialValues: { email: '', age: 0 } });
const values = form.values as Values;
```

## A note on `.vue` declarations

The generated declarations re-export from `.vue` modules. That resolves out of the box with
`vue-tsc` and the Vue language server, the normal setup for a Vue project.

If you type-check with plain `tsc`, enable:

```json
{ "compilerOptions": { "allowArbitraryExtensions": true } }
```

## Strictness

The library is written and built under `strict: true`, including
`noUncheckedIndexedAccess`. Its public types assume nothing about your compiler options.
