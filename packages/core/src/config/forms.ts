/**
 * Single source of truth for form controls, in the same spirit as
 * src/config/typography.ts. Edit here to restyle every field at once, or
 * override any slice at runtime with provideForms() / <FormsProvider>.
 */

import type { VariantToken } from './typography';

export type ControlSize = 'sm' | 'md' | 'lg';
/** filled = iOS grouped field, outlined = bordered, plain = borderless, inset = list row. */
export type ControlVariant = 'filled' | 'outlined' | 'plain';
export type ValidateTrigger = 'input' | 'blur' | 'submit' | 'never';

export interface ControlSizeTokens {
  minHeight: number;
  paddingX: number;
  paddingY: number;
  radius: number;
  /** Space between label, control and message. */
  gap: number;
  font: VariantToken;
  labelFont: VariantToken;
  messageFont: VariantToken;
  switchWidth: number;
  switchHeight: number;
  switchPadding: number;
  radioSize: number;
  trackHeight: number;
  thumbSize: number;
}

export interface FormsConfig {
  size: ControlSize;
  variant: ControlVariant;
  sizes: Record<ControlSize, ControlSizeTokens>;
  colors: {
    field: string;
    fieldFocus: string;
    fieldDisabled: string;
    border: string;
    borderFocus: string;
    borderError: string;
    ring: string;
    ringError: string;
    text: string;
    placeholder: string;
    accent: string;
    error: string;
    track: string;
    trackOn: string;
    thumb: string;
  };
  borderWidth: number;
  ringWidth: number;
  duration: number;
  haptics: boolean;
  /** When each field first validates, and when it re-checks once it is showing an error. */
  validateOn: ValidateTrigger;
  revalidateOn: ValidateTrigger;
  showRequiredMarker: boolean;
  requiredMarker: string;
  messages: {
    required: string;
  };
  datetime: {
    /** undefined follows the browser locale. */
    locale?: string;
    /** 0 = Sunday, 1 = Monday. */
    weekStart: 0 | 1;
    cellSize: number;
    wheelItemHeight: number;
    /** Rows visible in a wheel column; keep it odd so one sits centred. */
    wheelVisibleItems: number;
    minuteStep: number;
    /** 'auto' derives the clock from the locale. */
    use24Hour: boolean | 'auto';
    hapticOnScroll: boolean;
    dateFormat: Intl.DateTimeFormatOptions;
    timeFormat: Intl.DateTimeFormatOptions;
  };
}

export const forms: FormsConfig = {
  size: 'md',
  variant: 'filled',

  sizes: {
    sm: {
      minHeight: 36,
      paddingX: 10,
      paddingY: 7,
      radius: 9,
      gap: 5,
      font: 'subhead',
      labelFont: 'footnote',
      messageFont: 'caption',
      switchWidth: 42,
      switchHeight: 26,
      switchPadding: 2,
      radioSize: 18,
      trackHeight: 4,
      thumbSize: 20,
    },
    md: {
      minHeight: 44,
      paddingX: 13,
      paddingY: 10,
      radius: 11,
      gap: 6,
      font: 'callout',
      labelFont: 'subhead',
      messageFont: 'footnote',
      switchWidth: 51,
      switchHeight: 31,
      switchPadding: 2,
      radioSize: 22,
      trackHeight: 5,
      thumbSize: 24,
    },
    lg: {
      minHeight: 52,
      paddingX: 16,
      paddingY: 13,
      radius: 13,
      gap: 8,
      font: 'body',
      labelFont: 'subhead',
      messageFont: 'footnote',
      switchWidth: 60,
      switchHeight: 36,
      switchPadding: 3,
      radioSize: 24,
      trackHeight: 6,
      thumbSize: 28,
    },
  },

  colors: {
    field: '#111827',
    fieldFocus: '#111827',
    fieldDisabled: '#0b1220',
    border: '#1f2937',
    borderFocus: '#3b82f6',
    borderError: '#ef4444',
    ring: 'rgba(59, 130, 246, 0.25)',
    ringError: 'rgba(239, 68, 68, 0.25)',
    text: '#ffffff',
    placeholder: '#6b7280',
    accent: '#3b82f6',
    error: '#f87171',
    track: '#374151',
    trackOn: '#34c759',
    thumb: '#ffffff',
  },

  borderWidth: 1,
  ringWidth: 3,
  duration: 200,
  haptics: true,

  validateOn: 'blur',
  revalidateOn: 'input',

  showRequiredMarker: true,
  requiredMarker: '*',

  messages: {
    required: 'This field is required',
  },

  datetime: {
    locale: undefined,
    weekStart: 1,
    cellSize: 40,
    wheelItemHeight: 40,
    wheelVisibleItems: 5,
    minuteStep: 1,
    use24Hour: 'auto',
    hapticOnScroll: true,
    dateFormat: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
    timeFormat: { hour: 'numeric', minute: '2-digit' },
  },
};

export default forms;
