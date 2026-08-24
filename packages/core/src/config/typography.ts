/**
 * The single source of truth for typography.
 *
 * Edit this file to restyle every <Text> and <Heading> in the app at once, or
 * override any slice of it at runtime with provideTypography() / the
 * <TypographyProvider> component.
 */

export type FontToken = 'sans' | 'rounded' | 'serif' | 'mono';
export type WeightToken = 'regular' | 'medium' | 'semibold' | 'bold' | 'heavy';
export type ColorToken =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'quaternary'
  | 'inverted'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger';

export type VariantToken =
  | 'largeTitle'
  | 'title1'
  | 'title2'
  | 'title3'
  | 'headline'
  | 'body'
  | 'callout'
  | 'subhead'
  | 'footnote'
  | 'caption'
  | 'caption2'
  | 'overline'
  | 'mono';

export type TextAlign = 'left' | 'center' | 'right' | 'justify' | 'start' | 'end';
export type TextTransform = 'none' | 'uppercase' | 'lowercase' | 'capitalize';
export type TextWrap = 'normal' | 'balance' | 'pretty' | 'nowrap';

export interface TypeVariant {
  /** Base size in px, multiplied by `scale` at render time. */
  size: number;
  weight: WeightToken | number;
  /** Unitless line-height multiplier. */
  leading: number;
  /** Letter spacing in em. */
  tracking: number;
  family?: FontToken;
  color?: ColorToken;
  transform?: TextTransform;
  wrap?: TextWrap;
  /** Element rendered when the caller doesn't pass `as`. */
  as?: string;
  /** Escape hatch for utility classes a token can't express. */
  class?: string;
}

export interface TypographyConfig {
  /** Global size multiplier, the hook for Dynamic Type / accessibility sizing. */
  scale: number;
  /** Antialiasing hints, on by default for the native look on dark backgrounds. */
  smoothing: boolean;
  fonts: Record<FontToken, string>;
  weights: Record<WeightToken, number>;
  colors: Record<ColorToken, string>;
  variants: Record<VariantToken, TypeVariant>;
  /** <Heading :level> to variant mapping. */
  headings: Record<1 | 2 | 3 | 4 | 5 | 6, VariantToken>;
  defaults: {
    variant: VariantToken;
    family: FontToken;
    weight: WeightToken;
    color: ColorToken;
    /** Native apps don't let you select body text; opt in per element with `selectable`. */
    selectable: boolean;
  };
}

const systemSans =
  '-apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", Roboto, system-ui, sans-serif';

export const typography: TypographyConfig = {
  scale: 1,
  smoothing: true,

  fonts: {
    sans: systemSans,
    rounded: `ui-rounded, "SF Pro Rounded", "Nunito", ${systemSans}`,
    serif: 'ui-serif, "New York", Georgia, "Times New Roman", serif',
    mono: 'ui-monospace, SFMono-Regular, "SF Mono", "Cascadia Code", Menlo, monospace',
  },

  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    heavy: 800,
  },

  colors: {
    primary: '#ffffff',
    secondary: '#9ca3af',
    tertiary: '#6b7280',
    quaternary: '#4b5563',
    inverted: '#030712',
    accent: '#60a5fa',
    success: '#34d399',
    warning: '#fbbf24',
    danger: '#f87171',
  },

  // Sizes and leading follow the iOS text styles; tracking is tightened a little
  // for the larger sizes the way system faces do optically.
  variants: {
    largeTitle: { size: 34, weight: 'bold', leading: 1.21, tracking: -0.022, as: 'h1', wrap: 'balance' },
    title1: { size: 28, weight: 'bold', leading: 1.21, tracking: -0.02, as: 'h2', wrap: 'balance' },
    title2: { size: 22, weight: 'semibold', leading: 1.27, tracking: -0.018, as: 'h3', wrap: 'balance' },
    title3: { size: 20, weight: 'semibold', leading: 1.25, tracking: -0.014, as: 'h4', wrap: 'balance' },
    headline: { size: 17, weight: 'semibold', leading: 1.29, tracking: -0.012, as: 'h4' },
    body: { size: 17, weight: 'regular', leading: 1.47, tracking: -0.011, as: 'p', wrap: 'pretty' },
    callout: { size: 16, weight: 'regular', leading: 1.31, tracking: -0.01, as: 'p' },
    subhead: { size: 15, weight: 'regular', leading: 1.33, tracking: -0.006, color: 'secondary', as: 'p' },
    footnote: { size: 13, weight: 'regular', leading: 1.38, tracking: 0, color: 'secondary', as: 'p' },
    caption: { size: 12, weight: 'regular', leading: 1.33, tracking: 0, color: 'tertiary', as: 'span' },
    caption2: { size: 11, weight: 'regular', leading: 1.18, tracking: 0.006, color: 'tertiary', as: 'span' },
    overline: {
      size: 12,
      weight: 'semibold',
      leading: 1.33,
      tracking: 0.08,
      color: 'secondary',
      transform: 'uppercase',
      as: 'span',
    },
    mono: { size: 13, weight: 'regular', leading: 1.5, tracking: 0, family: 'mono', as: 'code' },
  },

  headings: {
    1: 'largeTitle',
    2: 'title1',
    3: 'title2',
    4: 'title3',
    5: 'headline',
    6: 'subhead',
  },

  defaults: {
    variant: 'body',
    family: 'sans',
    weight: 'regular',
    color: 'primary',
    selectable: false,
  },
};

export default typography;
