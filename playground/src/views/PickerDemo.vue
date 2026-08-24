<script setup lang="ts">
import { computed, ref } from 'vue';
import { z } from 'zod';
import { ChevronLeft } from 'lucide-vue-next';
import { Button, DatePicker, DateTimePicker, Form, FormsProvider, Text, TimePicker, toISODate, useForm, useNavigation, type ControlSize } from '@nativework/core';

const { back } = useNavigation();

const today = toISODate(new Date());
const nextYear = toISODate(new Date(new Date().getFullYear() + 1, 11, 31));

/* Standalone, plain v-model. */
const birthday = ref('');
const alarm = ref('07:30');
const meeting = ref('');
const inlineDate = ref(today);
const stay = ref<[string, string]>(['', '']);
const inlineRange = ref<[string, string]>(['', '']);

/* Bound to a form, validated by Zod. */
const schema = z.object({
  startsAt: z.string().min(1, 'Pick a start date and time'),
  duration: z.string().min(1, 'Pick an end time'),
});

const form = useForm({
  schema,
  initialValues: { startsAt: '', duration: '' },
  onSubmit: async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    booked.value = `${values.startsAt} → ${values.duration}`;
  },
});
const booked = ref('');

/* Config knobs. */
const size = ref<ControlSize>('md');
const use24Hour = ref(false);
const weekStart = ref<0 | 1>(1);
const sizes: ControlSize[] = ['sm', 'md', 'lg'];

const providerConfig = computed(() => ({
  size: size.value,
  datetime: { weekStart: weekStart.value, use24Hour: use24Hour.value },
}));

/* Weekends closed, for the disabledDate demo. */
function isWeekend(date: Date) {
  return date.getDay() === 0 || date.getDay() === 6;
}

const pill = 'px-3 py-1.5 rounded-lg text-sm border transition-colors capitalize';
function pillClass(active: boolean) {
  return active
    ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
    : 'bg-gray-950 border-gray-800 text-gray-400';
}
</script>

<template>
  <div class="h-full overflow-y-auto bg-gray-950">
    <header class="sticky top-0 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 z-10">
      <div class="px-4 py-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="back()">
          <template #icon-left><ChevronLeft :size="20" /></template>
          Back
        </Button>
        <h1 class="text-lg font-semibold text-white">Date &amp; time</h1>
      </div>
    </header>

    <div class="p-4 space-y-8">
      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Config</h2>
        <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Size</span>
            <div class="flex gap-2">
              <button v-for="s in sizes" :key="s" :class="[pill, pillClass(size === s)]" @click="size = s">
                {{ s }}
              </button>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Clock</span>
            <div class="flex gap-2">
              <button :class="[pill, pillClass(!use24Hour)]" @click="use24Hour = false">12 hour</button>
              <button :class="[pill, pillClass(use24Hour)]" @click="use24Hour = true">24 hour</button>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400 w-24 shrink-0">Week starts</span>
            <div class="flex gap-2">
              <button :class="[pill, pillClass(weekStart === 1)]" @click="weekStart = 1">Monday</button>
              <button :class="[pill, pillClass(weekStart === 0)]" @click="weekStart = 0">Sunday</button>
            </div>
          </div>
        </div>
      </section>

      <FormsProvider :config="providerConfig">
        <div class="space-y-8">
          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Pickers</h2>
            <p class="text-gray-500 text-sm">
              Tapping a field opens the bottom sheet. Swipe the calendar sideways to change month,
              tap the title to jump a year, and spin the wheels for time. Nothing commits until
              you hit Done.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5">
              <DatePicker
                v-model="birthday"
                label="Date of birth"
                :max="today"
                sheet-title="Date of birth"
                hint="Future dates are blocked by :max"
              />

              <TimePicker v-model="alarm" label="Alarm" :minute-step="5" hint="5 minute steps" />

              <DateTimePicker
                v-model="meeting"
                label="Meeting"
                :min="today"
                :max="nextYear"
                :disabled-date="isWeekend"
                :minute-step="15"
                hint="Weekends disabled, 15 minute steps"
              />

              <Text variant="footnote" color="tertiary">
                birthday: "{{ birthday }}" · alarm: "{{ alarm }}" · meeting: "{{ meeting }}"
              </Text>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Date range</h2>
            <p class="text-gray-500 text-sm">
              Hold a day and drag to sweep a range. Once it is set, tap either end to pick it up,
              then tap a new day to move it, the ends swap if you cross over. A plain tap starts a
              fresh range.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5">
              <DatePicker
                v-model="stay"
                range
                label="Stay"
                :min="today"
                sheet-title="Select dates"
                hint="Hold and drag, or tap the two ends"
              />
              <Text variant="footnote" color="tertiary">
                stay: [{{ stay[0] || '-' }}, {{ stay[1] || '-' }}]
              </Text>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              Inline range
            </h2>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <DatePicker v-model="inlineRange" range presentation="inline" />
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">
              Validated in a form
            </h2>
            <p class="text-gray-500 text-sm">
              Same controls with <code class="text-gray-400">name</code>, so Zod drives them like
              any other field.
            </p>
            <Form :form="form" class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-5">
              <DateTimePicker name="startsAt" label="Starts at" :min="today" required />
              <TimePicker name="duration" label="Ends at" :minute-step="15" required />
              <div class="flex items-center gap-3">
                <Button type="submit" :loading="form.isSubmitting.value">Book</Button>
                <Text v-if="booked" variant="footnote" color="success">Booked {{ booked }}</Text>
              </div>
            </Form>
          </section>

          <section class="space-y-3">
            <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Inline</h2>
            <p class="text-gray-500 text-sm">
              <code class="text-gray-400">presentation="inline"</code> drops the trigger and sheet
              and renders the panel in place.
            </p>
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <DatePicker v-model="inlineDate" presentation="inline" show-today />
            </div>
          </section>
        </div>
      </FormsProvider>

      <section class="space-y-3">
        <h2 class="text-sm font-medium text-gray-400 uppercase tracking-wider">Usage</h2>
        <div class="bg-gray-900 rounded-xl p-4 overflow-x-auto">
          <pre v-pre class="text-sm text-gray-300"><code>&lt;DatePicker v-model="date" label="Date" /&gt;              &lt;!-- "2026-08-23" --&gt;
&lt;DatePicker v-model="stay" range /&gt;                     &lt;!-- ["2026-08-23", "2026-08-30"] --&gt;
&lt;TimePicker v-model="time" :minute-step="15" /&gt;         &lt;!-- "07:30", 24h --&gt;
&lt;DateTimePicker v-model="when" /&gt;                       &lt;!-- "2026-08-23T07:30" --&gt;

&lt;DatePicker
  name="startsAt"          &lt;!-- binds to &lt;Form&gt;, validates with Zod --&gt;
  :min="today" :max="end"
  :disabled-date="(d) =&gt; d.getDay() === 0"
  :week-start="1"
  locale="en-GB"
  presentation="sheet"     &lt;!-- or "inline" --&gt;
  :display-format="{ dateStyle: 'medium' }"
  clearable
  show-today
/&gt;

&lt;!-- Defaults live in src/config/forms.ts under `datetime` --&gt;
&lt;FormsProvider :config="{ datetime: { use24Hour: true, weekStart: 0, minuteStep: 5 } }"&gt;</code></pre>
        </div>
      </section>
    </div>
  </div>
</template>
