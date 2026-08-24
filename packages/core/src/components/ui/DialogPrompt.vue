<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { ZodType } from 'zod';
import Dialog from './Dialog.vue';
import DialogActions from './DialogActions.vue';
import Text from './Text.vue';
import TextField from './form/TextField.vue';
import TextArea from './form/TextArea.vue';
import type { DialogSize, DialogTone } from '../../config/dialog';
import type { PortalTarget } from '../../composables/usePortal';

export interface Props {
  modelValue: boolean;
  title?: string;
  message?: string;
  /** Starting text; the dialog keeps its own draft until confirmed. */
  value?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  /** Zod schema the draft must satisfy before confirm is allowed. */
  schema?: ZodType;
  required?: boolean;
  multiline?: boolean;
  maxlength?: number;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  tone?: DialogTone;
  size?: DialogSize;
  confirmLabel?: string;
  cancelLabel?: string;
  actions?: 'row' | 'stacked';
  dismissible?: boolean;
  teleportTo?: PortalTarget;
  /** Return a promise to keep the spinner up until it settles. */
  onConfirm?: (value: string) => unknown;
}

const props = withDefaults(defineProps<Props>(), { tone: 'default', actions: 'row', type: 'text' });

const emit = defineEmits<{
  'update:modelValue': [open: boolean];
  confirm: [value: string];
  cancel: [];
}>();

const draft = ref(props.value ?? '');
const error = ref<string | undefined>();
const loading = ref(false);

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// Each opening starts from the given value, not from last time's draft.
watch(open, (value) => {
  if (value) {
    draft.value = props.value ?? '';
    error.value = undefined;
    loading.value = false;
  }
});

function validate(): boolean {
  if (props.required && !draft.value.trim()) {
    error.value = 'This field is required';
    return false;
  }
  if (props.schema) {
    const result = props.schema.safeParse(draft.value);
    if (!result.success) {
      error.value = result.error.issues[0]?.message;
      return false;
    }
  }
  error.value = undefined;
  return true;
}

async function confirm() {
  if (!validate()) return;
  if (props.onConfirm) {
    loading.value = true;
    try {
      await props.onConfirm(draft.value);
    } catch {
      loading.value = false;
      return;
    }
    loading.value = false;
  }
  emit('confirm', draft.value);
  open.value = false;
}

function cancel() {
  emit('cancel');
  open.value = false;
}
</script>

<template>
  <Dialog
    v-model="open"
    :title="title"
    :size="size"
    :tone="tone"
    :dismissible="dismissible"
    :teleport-to="teleportTo"
    @dismiss="cancel"
  >
    <Text v-if="message" variant="footnote" color="secondary" align="center">{{ message }}</Text>

    <TextArea
      v-if="multiline"
      v-model="draft"
      :label="label"
      :placeholder="placeholder"
      :hint="hint"
      :error="error"
      :maxlength="maxlength"
      data-autofocus
    />
    <TextField
      v-else
      v-model="draft"
      :label="label"
      :type="type"
      :placeholder="placeholder"
      :hint="hint"
      :error="error"
      :maxlength="maxlength"
      clearable
      data-autofocus
      @enter="confirm"
    />

    <template #footer>
      <DialogActions
        :tone="tone"
        :layout="actions"
        :confirm-label="confirmLabel"
        :cancel-label="cancelLabel"
        :loading="loading"
        @confirm="confirm"
        @cancel="cancel"
      />
    </template>
  </Dialog>
</template>
