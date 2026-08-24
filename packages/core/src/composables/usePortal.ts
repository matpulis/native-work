import {
  computed,
  inject,
  provide,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue';

export type PortalTarget = string | HTMLElement;

const PortalKey: InjectionKey<ComputedRef<PortalTarget>> = Symbol('portal-target');

/**
 * Where overlays (sheets, drawers) teleport to. Defaults to <body>.
 *
 * Point it at an element to keep overlays inside a container, a device frame, a
 * modal, an embedded preview. Give that element a `transform` so the overlays'
 * `position: fixed` resolves against it rather than the viewport.
 */
export function providePortalTarget(source: MaybeRefOrGetter<PortalTarget | null | undefined>) {
  const target = computed<PortalTarget>(() => toValue(source) ?? 'body');
  provide(PortalKey, target);
  return target;
}

export function usePortalTarget(override?: MaybeRefOrGetter<PortalTarget | undefined>) {
  const injected = inject(PortalKey, null);
  return computed<PortalTarget>(() => toValue(override) ?? injected?.value ?? 'body');
}
