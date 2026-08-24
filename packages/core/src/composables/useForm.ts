import {
  computed,
  inject,
  onUnmounted,
  provide,
  reactive,
  ref,
  useId,
  watch,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue';
import type { ZodType } from 'zod';
import type { ValidateTrigger } from '../config/forms';
import { useFormConfig } from './useFormConfig';

export type FormValues = Record<string, unknown>;

export interface FieldRegistration {
  schema: () => ZodType | undefined;
  required: () => boolean;
  defaultValue: unknown;
}

export interface FormApi {
  values: FormValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean>;
  isSubmitting: Ref<boolean>;
  submitCount: Ref<number>;
  isValid: ComputedRef<boolean>;
  isDirty: ComputedRef<boolean>;
  disabled: ComputedRef<boolean>;
  validateOn?: ValidateTrigger;
  revalidateOn?: ValidateTrigger;
  registerField: (name: string, registration: FieldRegistration) => void;
  unregisterField: (name: string) => void;
  getValue: (name: string) => unknown;
  setValue: (name: string, value: unknown) => void;
  setTouched: (name: string, value?: boolean) => void;
  setError: (name: string, message?: string) => void;
  setErrors: (errors: Record<string, string | undefined>) => void;
  validateField: (name: string) => string | undefined;
  validate: () => boolean;
  reset: (next?: FormValues) => void;
  handleSubmit: (event?: Event) => Promise<void>;
}

export interface UseFormOptions {
  /** A Zod object schema for the whole form. Issues are routed to fields by path. */
  schema?: ZodType;
  initialValues?: FormValues;
  validateOn?: ValidateTrigger;
  revalidateOn?: ValidateTrigger;
  disabled?: boolean;
  /** Disable every field while onSubmit is in flight. */
  disableWhileSubmitting?: boolean;
  onSubmit?: (values: FormValues) => unknown | Promise<unknown>;
  onError?: (errors: Record<string, string | undefined>) => void;
}

const FormKey: InjectionKey<FormApi> = Symbol('form');

export function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function firstIssueMessage(schema: ZodType, value: unknown): string | undefined {
  const result = schema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

/** Zod issues keyed by their top-level path segment, i.e. the field name. */
function issuesByField(schema: ZodType, values: FormValues): Map<string, string> {
  const map = new Map<string, string>();
  const result = schema.safeParse(values);
  if (result.success) return map;
  for (const issue of result.error.issues) {
    const key = issue.path.length ? String(issue.path[0]) : '';
    if (!map.has(key)) map.set(key, issue.message);
  }
  return map;
}

export function useForm(options: UseFormOptions = {}): FormApi {
  const { config } = useFormConfig();

  let initial: FormValues = { ...(options.initialValues ?? {}) };
  const values = reactive<FormValues>({ ...initial });
  const errors = reactive<Record<string, string | undefined>>({});
  const touched = reactive<Record<string, boolean>>({});
  const isSubmitting = ref(false);
  const submitCount = ref(0);

  const fields = new Map<string, FieldRegistration>();
  // Registration isn't reactive on its own; this makes computeds re-run.
  const fieldVersion = ref(0);

  function collectErrors(): Record<string, string | undefined> {
    fieldVersion.value;
    const next: Record<string, string | undefined> = {};
    const formIssues = options.schema ? issuesByField(options.schema, values) : new Map();

    for (const [name, registration] of fields) {
      const schema = registration.schema();
      let message = schema ? firstIssueMessage(schema, values[name]) : undefined;
      if (!message) message = formIssues.get(name);
      if (!message && registration.required() && isEmptyValue(values[name])) {
        message = config.value.messages.required;
      }
      next[name] = message;
    }

    // Schema paths with no field mounted still count, they must not pass silently.
    for (const [name, message] of formIssues) {
      if (!(name in next)) next[name] = message;
    }
    return next;
  }

  const isValid = computed(() => Object.values(collectErrors()).every((message) => !message));
  const isDirty = computed(() => JSON.stringify(values) !== JSON.stringify(initial));
  const disabled = computed(
    () =>
      !!options.disabled ||
      ((options.disableWhileSubmitting ?? true) && isSubmitting.value),
  );

  const api: FormApi = {
    values,
    errors,
    touched,
    isSubmitting,
    submitCount,
    isValid,
    isDirty,
    disabled,
    validateOn: options.validateOn,
    revalidateOn: options.revalidateOn,

    registerField(name, registration) {
      fields.set(name, registration);
      if (!(name in values)) values[name] = registration.defaultValue;
      if (!(name in initial)) initial = { ...initial, [name]: registration.defaultValue };
      fieldVersion.value++;
    },

    unregisterField(name) {
      fields.delete(name);
      delete errors[name];
      fieldVersion.value++;
    },

    getValue: (name) => values[name],
    setValue(name, value) {
      values[name] = value;
    },
    setTouched(name, value = true) {
      touched[name] = value;
    },
    setError(name, message) {
      if (message) errors[name] = message;
      else delete errors[name];
    },
    setErrors(next) {
      for (const key of Object.keys(errors)) delete errors[key];
      for (const [key, message] of Object.entries(next)) {
        if (message) errors[key] = message;
      }
    },

    validateField(name) {
      const registration = fields.get(name);
      const schema = registration?.schema();
      let message = schema ? firstIssueMessage(schema, values[name]) : undefined;
      if (!message && options.schema) message = issuesByField(options.schema, values).get(name);
      if (!message && registration?.required() && isEmptyValue(values[name])) {
        message = config.value.messages.required;
      }
      return message;
    },

    validate() {
      const next = collectErrors();
      api.setErrors(next);
      return Object.values(next).every((message) => !message);
    },

    reset(next) {
      if (next) initial = { ...next };
      for (const key of Object.keys(values)) delete values[key];
      Object.assign(values, initial);
      for (const key of Object.keys(errors)) delete errors[key];
      for (const key of Object.keys(touched)) delete touched[key];
      submitCount.value = 0;
    },

    async handleSubmit(event) {
      event?.preventDefault();
      submitCount.value++;
      for (const name of fields.keys()) touched[name] = true;

      if (!api.validate()) {
        options.onError?.({ ...errors });
        return;
      }
      isSubmitting.value = true;
      try {
        await options.onSubmit?.({ ...values });
      } finally {
        isSubmitting.value = false;
      }
    },
  };

  return api;
}

export function provideForm(form: FormApi) {
  provide(FormKey, form);
  return form;
}

export function useFormContext() {
  return inject(FormKey, null);
}

/* --------------------------------------------------------------------- fields */

export interface FieldProps {
  /** Binds the control to a <Form> by key. Without it the control is standalone. */
  name?: string;
  /** Zod schema for this one field. Works standalone or inside a form. */
  schema?: ZodType;
  label?: string;
  hint?: string;
  /** Externally controlled error, wins over validation. */
  error?: string;
  required?: boolean;
  disabled?: boolean;
  validateOn?: ValidateTrigger;
  revalidateOn?: ValidateTrigger;
}

export interface UseFieldOptions<T> {
  defaultValue: T;
}

export function useField<T>(
  props: FieldProps & { modelValue?: T },
  emit: (event: 'update:modelValue', value: T) => void,
  options: UseFieldOptions<T>,
) {
  const { config } = useFormConfig();
  const form = useFormContext();
  const id = useId();

  const bound = computed(() => !!form && !!props.name);
  const localValue = ref(props.modelValue ?? options.defaultValue) as Ref<T>;
  const localError = ref<string | undefined>();
  const localTouched = ref(false);
  const hasValidated = ref(false);

  watch(
    () => props.modelValue,
    (next) => {
      if (next !== undefined) localValue.value = next;
    },
  );

  if (form && props.name) {
    const name = props.name;
    form.registerField(name, {
      schema: () => props.schema,
      required: () => !!props.required,
      defaultValue: props.modelValue ?? options.defaultValue,
    });
    onUnmounted(() => form.unregisterField(name));
  }

  const value = computed<T>({
    get: () => {
      if (!bound.value) return localValue.value;
      const current = form!.getValue(props.name!) as T | undefined;
      return current === undefined ? options.defaultValue : current;
    },
    set: (next) => {
      if (bound.value) form!.setValue(props.name!, next);
      else localValue.value = next;
      emit('update:modelValue', next);
    },
  });

  const error = computed(() =>
    props.error ?? (bound.value ? form!.errors[props.name!] : localError.value),
  );
  const touched = computed(() =>
    bound.value ? !!form!.touched[props.name!] : localTouched.value,
  );
  const disabled = computed(() => !!props.disabled || !!form?.disabled.value);

  const validateOn = computed(
    () => props.validateOn ?? form?.validateOn ?? config.value.validateOn,
  );
  const revalidateOn = computed(
    () => props.revalidateOn ?? form?.revalidateOn ?? config.value.revalidateOn,
  );
  // Once a field has spoken up, it keeps checking on every change.
  const isLive = computed(
    () => hasValidated.value || !!error.value || (form?.submitCount.value ?? 0) > 0,
  );

  function validate(): string | undefined {
    hasValidated.value = true;
    if (bound.value) {
      const message = form!.validateField(props.name!);
      form!.setError(props.name!, message);
      return message;
    }
    let message: string | undefined;
    if (props.schema) message = firstIssueMessage(props.schema, value.value);
    if (!message && props.required && isEmptyValue(value.value)) {
      message = config.value.messages.required;
    }
    localError.value = message;
    return message;
  }

  function setTouched(next = true) {
    if (bound.value) form!.setTouched(props.name!, next);
    else localTouched.value = next;
  }

  function onInput(next: T) {
    value.value = next;
    if (validateOn.value === 'input' || (isLive.value && revalidateOn.value === 'input')) {
      validate();
    }
  }

  function onBlur() {
    setTouched(true);
    if (validateOn.value === 'blur' || (isLive.value && revalidateOn.value === 'blur')) {
      validate();
    }
  }

  return {
    id,
    value,
    error,
    hasError: computed(() => !!error.value),
    touched,
    disabled,
    required: computed(() => !!props.required),
    describedBy: computed(() => (error.value || props.hint ? `${id}-message` : undefined)),
    onInput,
    onBlur,
    setTouched,
    validate,
  };
}
