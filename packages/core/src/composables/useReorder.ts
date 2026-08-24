/**
 * Props for <Reorder>. They live here rather than in the SFC because a generic
 * <script setup generic="T"> cannot export a type that references T.
 */
export interface ReorderProps<T> {
  modelValue: T[];
  disabled?: boolean;
  handleOnly?: boolean;
  pressDelay?: number;
  animationDuration?: number;
  itemKey?: string | ((item: T, index: number) => string | number);
  /** Indices that can't be picked up or crossed. Prefer `disabledItem` for filtered lists. */
  disabledIndices?: number[];
  /** Predicate form of `disabledIndices`, survives filtering and sorting. */
  disabledItem?: (item: T, index: number) => boolean;
  itemClass?: string;
  activeClass?: string;
  /** Styles the gap the lifted item left behind. Rendered when set, or when #placeholder is used. */
  placeholderClass?: string;
  /** Extra classes for the list container, e.g. a flex row when axis is x. */
  containerClass?: string;
  axis?: 'y' | 'x';
  liftScale?: number;
  liftShadow?: boolean;
  liftRotate?: number;
  liftOpacity?: number;
  hapticOnLift?: boolean;
  hapticOnSwap?: boolean;
  /** Keep the lifted item inside the list, or inside its pinned neighbours. */
  clampToBounds?: boolean;
  /** Scroll the nearest scrollable ancestor when dragging near its edge. */
  autoScroll?: boolean;
  scrollThreshold?: number;
  scrollSpeed?: number;
  scrollContainer?: HTMLElement | null;
  cancelOnEscape?: boolean;
  keyboard?: boolean;
  /** Used for screen-reader announcements. Defaults to "Item N". */
  itemLabel?: (item: T, index: number) => string;
  keyboardHint?: string;
  /** Return false (or a promise of it) to reject the drop and snap back. */
  beforeReorder?: (payload: {
    from: number;
    to: number;
    items: T[];
  }) => boolean | Promise<boolean>;
}
