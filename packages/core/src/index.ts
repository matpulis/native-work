/**
 * @nativework/core, public API.
 *
 * Styles are shipped separately so nothing is forced on the host app:
 *   import '@nativework/core/style.css'
 */

/* ------------------------------------------------------------- components */

export { default as Button } from './components/Button.vue';
export { default as RouterTransition } from './components/RouterTransition.vue';

export { default as ActionSheet } from './components/ui/ActionSheet.vue';
export { default as Drawer } from './components/ui/Drawer.vue';
export { default as Reorder } from './components/ui/Reorder.vue';
export { default as PullToRefresh } from './components/ui/PullToRefresh.vue';

export { default as Dialog } from './components/ui/Dialog.vue';
export { default as DialogActions } from './components/ui/DialogActions.vue';
export { default as DialogConfirm } from './components/ui/DialogConfirm.vue';
export { default as DialogPrompt } from './components/ui/DialogPrompt.vue';
export { default as DialogHost } from './components/ui/DialogHost.vue';
export { default as DialogProvider } from './components/ui/DialogProvider.vue';

export { default as Text } from './components/ui/Text.vue';
export { default as Heading } from './components/ui/Heading.vue';
export { default as TypographyProvider } from './components/ui/TypographyProvider.vue';

export { default as Form } from './components/ui/form/Form.vue';
export { default as FormsProvider } from './components/ui/form/FormsProvider.vue';
export { default as FieldShell } from './components/ui/form/FieldShell.vue';
export { default as TextField } from './components/ui/form/TextField.vue';
export { default as TextArea } from './components/ui/form/TextArea.vue';
export { default as ToggleSwitch } from './components/ui/form/ToggleSwitch.vue';
export { default as RadioGroup } from './components/ui/form/RadioGroup.vue';
export { default as Radio } from './components/ui/form/Radio.vue';
export { default as Slider } from './components/ui/form/Slider.vue';
export { default as PinInput } from './components/ui/form/PinInput.vue';
export { default as Calendar } from './components/ui/form/Calendar.vue';
export { default as TimeWheel } from './components/ui/form/TimeWheel.vue';
export { default as PickerSheet } from './components/ui/form/PickerSheet.vue';
export { default as DatePicker } from './components/ui/form/DatePicker.vue';
export { default as TimePicker } from './components/ui/form/TimePicker.vue';
export { default as DateTimePicker } from './components/ui/form/DateTimePicker.vue';

/* ------------------------------------------------------------ composables */

export { useNavigation } from './composables/useNavigation';
export { useNativeTransition, nativeTransition } from './composables/useNativeTransition';

export {
  useTypography,
  provideTypography,
  mergeTypography,
  resolveType,
} from './composables/useTypography';

export {
  useFormConfig,
  provideFormConfig,
  mergeForms,
  useControlBox,
} from './composables/useFormConfig';

export {
  useForm,
  useField,
  provideForm,
  useFormContext,
  isEmptyValue,
} from './composables/useForm';

export { useRadioGroupContext, RadioGroupKey } from './composables/useRadioGroup';
export { providePortalTarget, usePortalTarget } from './composables/usePortal';
export { useDialog, dialogQueue } from './composables/useDialog';
export { useDialogConfig, provideDialogConfig, mergeDialog } from './composables/useDialogConfig';
export type { ReorderProps } from './composables/useReorder';

export {
  toISODate,
  toISOTime,
  toISODateTime,
  parseISODate,
  parseISOTime,
  parseISODateTime,
  startOfDay,
  isSameDay,
  isBefore,
  isAfter,
  addMonths,
  buildMonth,
  weekdayLabels,
  monthLabel,
  formatDate,
  localeUses24Hour,
  clampDate,
} from './composables/useDateTime';

/* ----------------------------------------------------------------- config */

export { typography } from './config/typography';
export { forms } from './config/forms';
export { dialog } from './config/dialog';

/* ------------------------------------------------------------------ types */

export type {
  TypographyConfig,
  TypeVariant,
  VariantToken,
  ColorToken,
  FontToken,
  WeightToken,
  TextAlign,
  TextTransform,
  TextWrap,
} from './config/typography';

export type {
  TypographyOverrides,
  TypeOptions,
  TextProps,
  HeadingProps,
  ResolvedType,
} from './composables/useTypography';

export type {
  FormsConfig,
  ControlSize,
  ControlSizeTokens,
  ControlVariant,
  ValidateTrigger,
} from './config/forms';

export type { FormsOverrides } from './composables/useFormConfig';

export type { DialogConfig, DialogSize, DialogSizeTokens, DialogTone } from './config/dialog';
export type { DialogOverrides } from './composables/useDialogConfig';
export type {
  AlertOptions,
  ConfirmOptions,
  PromptOptions,
  DialogKind,
  DialogRequest,
} from './composables/useDialog';
export type { Props as DialogProps } from './components/ui/Dialog.vue';
export type { Props as DialogConfirmProps } from './components/ui/DialogConfirm.vue';
export type { Props as DialogPromptProps } from './components/ui/DialogPrompt.vue';

export type {
  FormApi,
  FormValues,
  FieldProps,
  FieldRegistration,
  UseFormOptions,
  UseFieldOptions,
} from './composables/useForm';

export type {
  RadioGroupContext,
  RadioOption,
  RadioValue,
  RadioVariant,
} from './composables/useRadioGroup';

export type { PortalTarget } from './composables/usePortal';
export type { CalendarDay } from './composables/useDateTime';
export type { TransitionDirection, TransitionConfig } from './composables/useNativeTransition';

export type { ButtonProps } from './components/Button.vue';
export type { DrawerSide, Props as DrawerProps } from './components/ui/Drawer.vue';
export type { SnapPoint, Props as ActionSheetProps } from './components/ui/ActionSheet.vue';
export type { PullEdge, PullMode, Props as PullToRefreshProps } from './components/ui/PullToRefresh.vue';
export type { SliderValue, SliderMark } from './components/ui/form/Slider.vue';
export type { PinMode, Props as PinInputProps } from './components/ui/form/PinInput.vue';
export type { CalendarValue } from './components/ui/form/Calendar.vue';
