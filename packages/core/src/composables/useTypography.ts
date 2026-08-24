import {
  computed,
  inject,
  provide,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue';
import {
  typography as defaultTypography,
  type ColorToken,
  type FontToken,
  type TextAlign,
  type TextTransform,
  type TextWrap,
  type TypeVariant,
  type TypographyConfig,
  type VariantToken,
  type WeightToken,
} from '../config/typography';

/** Every field optional, one level deep on the token maps. */
export interface TypographyOverrides {
  scale?: number;
  smoothing?: boolean;
  fonts?: Partial<TypographyConfig['fonts']>;
  weights?: Partial<TypographyConfig['weights']>;
  colors?: Partial<TypographyConfig['colors']>;
  variants?: Partial<Record<VariantToken, Partial<TypeVariant>>>;
  headings?: Partial<TypographyConfig['headings']>;
  defaults?: Partial<TypographyConfig['defaults']>;
}

/** Per-element overrides. Anything left out falls back to the variant, then the config. */
export interface TypeOptions {
  variant?: VariantToken;
  weight?: WeightToken | number;
  /** A color token, or any raw CSS color for one-offs. */
  color?: ColorToken | (string & {});
  family?: FontToken;
  /** Size in px before `scale` is applied. */
  size?: number;
  leading?: number;
  tracking?: number;
  align?: TextAlign;
  transform?: TextTransform;
  wrap?: TextWrap;
  italic?: boolean;
  /** Tabular figures, keeps numbers from shifting as they change. */
  numeric?: boolean;
  truncate?: boolean;
  /** Clamp to N lines. Takes precedence over `truncate`. */
  lines?: number;
  selectable?: boolean;
}

export interface TextProps extends TypeOptions {
  as?: string;
}

export interface HeadingProps extends TypeOptions {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  as?: string;
}

export interface ResolvedType {
  tag: string;
  class: string;
  style: Record<string, string | number>;
}

const TypographyKey: InjectionKey<ComputedRef<TypographyConfig>> = Symbol('typography');

/** Inline boxes ignore overflow, so truncation needs these promoted. */
const INLINE_TAGS = new Set([
  'span',
  'code',
  'em',
  'strong',
  'small',
  'a',
  'label',
  'b',
  'i',
  'kbd',
  'mark',
]);

export function mergeTypography(
  base: TypographyConfig,
  overrides: TypographyOverrides | undefined,
): TypographyConfig {
  if (!overrides) return base;

  const variants = { ...base.variants };
  for (const [name, patch] of Object.entries(overrides.variants ?? {})) {
    const key = name as VariantToken;
    if (patch) variants[key] = { ...variants[key], ...patch };
  }

  return {
    scale: overrides.scale ?? base.scale,
    smoothing: overrides.smoothing ?? base.smoothing,
    fonts: { ...base.fonts, ...overrides.fonts },
    weights: { ...base.weights, ...overrides.weights },
    colors: { ...base.colors, ...overrides.colors },
    variants,
    headings: { ...base.headings, ...overrides.headings },
    defaults: { ...base.defaults, ...overrides.defaults },
  };
}

/**
 * Override the config for this subtree. Call it in App.vue for the whole app, or
 * use <TypographyProvider> in a template. Nested calls merge onto their parent.
 */
export function provideTypography(source: MaybeRefOrGetter<TypographyOverrides>) {
  const parent = inject(TypographyKey, null);
  const merged = computed(() =>
    mergeTypography(parent?.value ?? defaultTypography, toValue(source)),
  );
  provide(TypographyKey, merged);
  return merged;
}

export function useTypography() {
  const injected = inject(TypographyKey, null);
  const config = computed(() => injected?.value ?? defaultTypography);
  return {
    config,
    resolve: (options: TextProps) => resolveType(config.value, options),
  };
}

export function resolveType(config: TypographyConfig, options: TextProps): ResolvedType {
  const fallback = config.variants[config.defaults.variant];
  const variant = config.variants[options.variant ?? config.defaults.variant] ?? fallback;

  const weightToken = options.weight ?? variant.weight ?? config.defaults.weight;
  const weight =
    typeof weightToken === 'number' ? weightToken : (config.weights[weightToken] ?? 400);

  const colorToken = options.color ?? variant.color ?? config.defaults.color;
  // Unknown tokens pass straight through, so `color="#ff0"` works for one-offs.
  const color = config.colors[colorToken as ColorToken] ?? colorToken;

  const size = (options.size ?? variant.size) * config.scale;
  const family = config.fonts[options.family ?? variant.family ?? config.defaults.family];

  const tag = options.as ?? variant.as ?? 'p';

  const style: Record<string, string | number> = {
    fontFamily: family,
    fontSize: `${Math.round(size * 100) / 100}px`,
    fontWeight: weight,
    lineHeight: String(options.leading ?? variant.leading),
    letterSpacing: `${options.tracking ?? variant.tracking}em`,
    color,
  };

  const transform = options.transform ?? variant.transform;
  if (transform) style.textTransform = transform;

  const wrap = options.wrap ?? variant.wrap;
  if (wrap) style.textWrap = wrap;

  if (options.align) style.textAlign = options.align;
  if (options.italic) style.fontStyle = 'italic';
  if (options.numeric) style.fontVariantNumeric = 'tabular-nums';

  if (!(options.selectable ?? config.defaults.selectable)) {
    style.userSelect = 'none';
    style.WebkitUserSelect = 'none';
  }

  if (config.smoothing) {
    style.WebkitFontSmoothing = 'antialiased';
    style.MozOsxFontSmoothing = 'grayscale';
  }

  if (options.lines && options.lines > 0) {
    style.display = '-webkit-box';
    style.WebkitBoxOrient = 'vertical';
    style.WebkitLineClamp = String(options.lines);
    style.maxWidth = '100%';
    style.overflow = 'hidden';
  } else if (options.truncate) {
    // overflow and text-overflow do nothing on an inline box, so a span or code
    // tag has to be promoted or the text just runs off the screen.
    if (INLINE_TAGS.has(tag)) style.display = 'inline-block';
    style.maxWidth = '100%';
    style.overflow = 'hidden';
    style.textOverflow = 'ellipsis';
    style.whiteSpace = 'nowrap';
  }

  return {
    tag,
    class: variant.class ?? '',
    style,
  };
}
