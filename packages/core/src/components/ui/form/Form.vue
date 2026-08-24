<script setup lang="ts">
import type { ZodType } from 'zod';
import { provideForm, useForm, type FormApi, type FormValues } from '../../../composables/useForm';
import type { ValidateTrigger } from '../../../config/forms';

const props = defineProps<{
  /** Bring your own controller from useForm(), or let <Form> create one. */
  form?: FormApi;
  schema?: ZodType;
  initialValues?: FormValues;
  validateOn?: ValidateTrigger;
  revalidateOn?: ValidateTrigger;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  submit: [values: FormValues];
  error: [errors: Record<string, string | undefined>];
}>();

const form =
  props.form ??
  useForm({
    schema: props.schema,
    initialValues: props.initialValues,
    validateOn: props.validateOn,
    revalidateOn: props.revalidateOn,
    disabled: props.disabled,
    onSubmit: (values) => emit('submit', values),
    onError: (errors) => emit('error', errors),
  });

provideForm(form);
defineExpose({ form });
</script>

<template>
  <form novalidate @submit="form.handleSubmit">
    <slot
      :form="form"
      :values="form.values"
      :errors="form.errors"
      :is-valid="form.isValid.value"
      :is-dirty="form.isDirty.value"
      :is-submitting="form.isSubmitting.value"
      :submit="form.handleSubmit"
      :reset="form.reset"
    />
  </form>
</template>
