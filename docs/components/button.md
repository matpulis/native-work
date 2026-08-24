<script setup>
import { ref } from 'vue';
const loading = ref(false);
function simulate() {
  loading.value = true;
  setTimeout(() => (loading.value = false), 1600);
}
</script>

# Button

The one plain component in the library, everything else is a behaviour. Five variants, five
sizes, icon slots and a loading state.

<Demo title="Variants">
  <div class="flex flex-wrap gap-2">
    <Button variant="primary">Primary</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="destructive">Destructive</Button>
  </div>
</Demo>

```vue
<Button variant="primary">Primary</Button>
<Button variant="destructive">Delete</Button>
```

## Sizes

<Demo title="xs through xl">
  <div class="flex flex-wrap items-center gap-2">
    <Button size="xs">xs</Button>
    <Button size="sm">sm</Button>
    <Button size="md">md</Button>
    <Button size="lg">lg</Button>
    <Button size="xl">xl</Button>
  </div>
</Demo>

## Loading and disabled

A loading button is disabled while it spins, so a double submit is impossible.

<Demo title="Press to simulate a request">
  <div class="flex flex-wrap gap-2">
    <Button :loading="loading" @click="simulate">Save changes</Button>
    <Button variant="secondary" disabled>Disabled</Button>
  </div>
</Demo>

```vue
<Button :loading="isSubmitting" @click="save">Save changes</Button>
```

## Icons and width

<Demo title="Icon slots and full width">
  <div class="space-y-2">
    <Button full-width>Full width</Button>
    <div class="flex gap-2">
      <Button rounded="full" variant="secondary">Rounded</Button>
      <Button rounded="none" variant="outline">Square</Button>
    </div>
  </div>
</Demo>

```vue
<Button full-width rounded="full">
  <template #icon-left><Plus :size="16" /></template>
  Add item
  <template #icon-right><ArrowRight :size="16" /></template>
</Button>
```

<ApiTable name="Button" />
