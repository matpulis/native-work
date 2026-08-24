# Config providers

Three configs, three providers, one pattern. Each merges onto whatever a parent provided, so a
subtree can differ in one value without repeating the rest.

```ts
import {
  provideTypography, useTypography, mergeTypography,
  provideFormConfig, useFormConfig, useControlBox, mergeForms,
  provideDialogConfig, useDialogConfig, mergeDialog,
} from '@nativework/core';
```

## Providing

Pass a getter and it stays reactive:

```ts
provideTypography(() => ({ scale: uiScale.value, defaults: { family: 'rounded' } }));
provideFormConfig(() => ({ size: 'lg', variant: 'outlined' }));
provideDialogConfig(() => ({ backdropBlur: 0 }));
```

Or use the components, which do the same thing:

```vue
<TypographyProvider :scale="1.2" :config="{ colors: { primary: '#fde68a' } }">...</TypographyProvider>
<FormsProvider :size="'sm'" :config="{ validateOn: 'input' }">...</FormsProvider>
<DialogProvider :config="{ labels: { confirm: 'Yes' } }">...</DialogProvider>
```

## Reading

```ts
const { config } = useTypography();        // ComputedRef<TypographyConfig>
const { config, tokensFor } = useFormConfig();
const { config, tokensFor } = useDialogConfig();

tokensFor('lg').minHeight;                 // size tokens for a given size
```

`useTypography().resolve(options)` turns per-element options into a style object, the same call
`<Text>` makes:

```ts
const { style, tag, class: className } = resolve({ variant: 'headline', color: 'accent' });
```

`useControlBox()` returns the bordered box style every control shares, so a custom control can
match the built-ins exactly:

```ts
const box = useControlBox();
const style = box({ size: 'md', variant: 'filled', focused, error, disabled, row: true });
```

## Merging by hand

```ts
import { forms, mergeForms } from '@nativework/core';

const resolved = mergeForms(forms, { size: 'lg', colors: { accent: '#22c55e' } });
```

Useful when you want to show the resolved values, the playground's config panels do exactly
this to keep their readouts honest.

See [configuration](/guide/configuration) for the full token reference.
