<script setup lang="ts">
import { computed } from 'vue';
import api from '../../data/api.json';

/**
 * Renders props, events and slots straight from the generated API data, which
 * is extracted from the component source. Nothing here is hand-maintained.
 */
const props = withDefaults(
  defineProps<{
    name: string;
    /** Hide inherited form-field props on pages that document them once elsewhere. */
    only?: string;
    exclude?: string;
  }>(),
  {},
);

type Entry = {
  props: { name: string; type: string; default: string; required: boolean; description: string }[];
  emits: { name: string; payload: string; description: string }[];
  slots: string[];
};

const entry = computed<Entry | undefined>(() => (api as Record<string, Entry>)[props.name]);

const list = computed(() => {
  const all = entry.value?.props ?? [];
  const only = props.only?.split(',').map((item) => item.trim());
  const exclude = props.exclude?.split(',').map((item) => item.trim());
  return all
    .filter((prop) => (only ? only.includes(prop.name) : true))
    .filter((prop) => (exclude ? !exclude.includes(prop.name) : true));
});

function clean(value: string) {
  return value.replace(/\s*\|\s*undefined$/, '');
}
</script>

<template>
  <div v-if="!entry" class="nw-api__missing">
    No API data for <code>{{ name }}</code>, run <code>pnpm --filter docs api:generate</code>.
  </div>

  <template v-else>
    <h3 v-if="list.length" :id="`${name.toLowerCase()}-props`">Props</h3>
    <table v-if="list.length" class="nw-api">
      <thead>
        <tr>
          <th>Prop</th>
          <th>Type</th>
          <th>Default</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="prop in list" :key="prop.name">
          <td>
            <code class="nw-api__name">{{ prop.name }}</code>
            <span v-if="prop.required" class="nw-api__required" title="Required">*</span>
            <p v-if="prop.description" class="nw-api__doc">{{ prop.description }}</p>
          </td>
          <td><code class="nw-api__type">{{ clean(prop.type) }}</code></td>
          <td>
            <code v-if="prop.default !== 'undefined'" class="nw-api__default">{{ prop.default }}</code>
            <span v-else class="nw-api__muted">-</span>
          </td>
        </tr>
      </tbody>
    </table>

    <template v-if="entry.emits.length">
      <h3 :id="`${name.toLowerCase()}-events`">Events</h3>
      <table class="nw-api">
        <thead>
          <tr>
            <th>Event</th>
            <th>Payload</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="event in entry.emits" :key="event.name">
            <td>
              <code class="nw-api__name">{{ event.name }}</code>
              <p v-if="event.description" class="nw-api__doc">{{ event.description }}</p>
            </td>
            <td><code class="nw-api__type">{{ event.payload }}</code></td>
          </tr>
        </tbody>
      </table>
    </template>

    <template v-if="entry.slots.length">
      <h3 :id="`${name.toLowerCase()}-slots`">Slots</h3>
      <p class="nw-api__slots">
        <code v-for="slot in entry.slots" :key="slot">{{ slot }}</code>
      </p>
    </template>
  </template>
</template>

<style scoped>
.nw-api {
  display: table;
  width: 100%;
  margin: 16px 0 28px;
  font-size: 14px;
}

.nw-api th {
  text-align: left;
  white-space: nowrap;
}

.nw-api td {
  vertical-align: top;
}

.nw-api__name {
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.nw-api__required {
  color: var(--vp-c-danger-1);
  margin-left: 2px;
  font-weight: 700;
}

.nw-api__type,
.nw-api__default {
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

.nw-api__doc {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  max-width: 46ch;
}

.nw-api__muted {
  color: var(--vp-c-text-3);
}

.nw-api__slots code {
  margin-right: 8px;
}

.nw-api__missing {
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
  font-size: 14px;
}
</style>
