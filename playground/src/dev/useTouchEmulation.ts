import { onBeforeUnmount, onMounted, reactive, type Ref } from 'vue';

/**
 * Playground-only: makes a mouse behave like a finger inside a container.
 *
 * The native mouse chain is suppressed and replaced with the sequence a real
 * touch produces, pointer events carrying `pointerType: 'touch'`, the matching
 * touch events, and a synthesised focus + click for taps. That means components
 * with separate mouse and touch paths (PullToRefresh, the Calendar range drag)
 * actually run their touch code on a desktop.
 *
 * Because synthetic events don't drive the browser's scroller, drag-to-scroll
 * and its momentum are implemented here, gated on `touch-action` and on whether
 * a component claimed the gesture, the same two things the browser consults.
 */

const TAP_MOVE_TOLERANCE = 6;
const TAP_DURATION = 700;
/** Per-frame velocity decay for the fling, and the speed it stops at. */
const MOMENTUM_DECAY = 0.94;
const MOMENTUM_CUTOFF = 0.02;
const FRAME_MS = 16;

const MOUSE_EVENTS = ['mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'contextmenu'];
const POINTER_EVENTS = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'];
const SCROLLABLE = /(auto|scroll|overlay)/;

export interface TouchCursor {
  x: number;
  y: number;
  pressed: boolean;
  visible: boolean;
}

export function touchEmulationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof TouchEvent !== 'function' || typeof Touch !== 'function') return false;
  try {
    // Safari exposes TouchEvent but not a usable constructor.
    new Touch({ identifier: 0, target: document.body });
    return true;
  } catch {
    return false;
  }
}

export function useTouchEmulation(root: Ref<HTMLElement | null>, enabled: Ref<boolean>) {
  const synthetic = new WeakSet<Event>();
  /** Position of the fingertip the shell draws in place of the mouse cursor. */
  const cursor = reactive<TouchCursor>({ x: 0, y: 0, pressed: false, visible: false });

  let active = false;
  let startTarget: HTMLElement | null = null;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let moved = false;
  let pointerId = 1;

  // Panning state.
  let scrollNode: HTMLElement | null = null;
  let allowX = false;
  let allowY = false;
  let claimed = false;
  let lastX = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocityX = 0;
  let velocityY = 0;
  let momentumId: number | null = null;

  function inRoot(target: EventTarget | null): target is HTMLElement {
    return target instanceof Node && !!root.value?.contains(target);
  }

  function makeTouch(target: HTMLElement, x: number, y: number): Touch {
    return new Touch({
      identifier: 1,
      target,
      clientX: x,
      clientY: y,
      pageX: x + window.scrollX,
      pageY: y + window.scrollY,
      screenX: x,
      screenY: y,
      radiusX: 11,
      radiusY: 11,
      rotationAngle: 0,
      force: 1,
    });
  }

  function fireTouch(type: string, target: HTMLElement, x: number, y: number): TouchEvent {
    const touch = makeTouch(target, x, y);
    const ongoing = type === 'touchend' || type === 'touchcancel' ? [] : [touch];
    const event = new TouchEvent(type, {
      touches: ongoing,
      targetTouches: ongoing,
      changedTouches: [touch],
      bubbles: true,
      cancelable: type !== 'touchcancel',
      composed: true,
      view: window,
    });
    synthetic.add(event);
    target.dispatchEvent(event);
    return event;
  }

  function firePointer(
    type: string,
    target: HTMLElement,
    x: number,
    y: number,
    buttons: number,
  ): PointerEvent {
    const event = new PointerEvent(type, {
      pointerId,
      pointerType: 'touch',
      isPrimary: true,
      width: 22,
      height: 22,
      pressure: buttons ? 0.5 : 0,
      clientX: x,
      clientY: y,
      screenX: x,
      screenY: y,
      button: type === 'pointermove' ? -1 : 0,
      buttons,
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
    });
    synthetic.add(event);
    target.dispatchEvent(event);
    return event;
  }

  function suppress(event: Event) {
    event.stopImmediatePropagation();
    if (event.cancelable) event.preventDefault();
  }

  /* ------------------------------------------------------------- panning */

  /** Closest declared touch-action wins, the way the browser's hit test resolves it. */
  function resolveTouchAction(el: HTMLElement | null): string {
    let node: HTMLElement | null = el;
    while (node && node !== document.body) {
      const value = getComputedStyle(node).touchAction;
      if (value && value !== 'auto') return value;
      node = node.parentElement;
    }
    return 'auto';
  }

  function findScrollable(el: HTMLElement | null): HTMLElement | null {
    let node: HTMLElement | null = el;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = getComputedStyle(node);
      const scrollsY = SCROLLABLE.test(style.overflowY) && node.scrollHeight > node.clientHeight;
      const scrollsX = SCROLLABLE.test(style.overflowX) && node.scrollWidth > node.clientWidth;
      if (scrollsY || scrollsX) return node;
      node = node.parentElement;
    }
    return null;
  }

  function stopMomentum() {
    if (momentumId !== null) cancelAnimationFrame(momentumId);
    momentumId = null;
  }

  function panBy(dx: number, dy: number) {
    if (!scrollNode) return;
    if (allowY) scrollNode.scrollTop -= dy;
    if (allowX) scrollNode.scrollLeft -= dx;
  }

  function fling() {
    if (!scrollNode) return;
    if (Math.abs(velocityY) < MOMENTUM_CUTOFF && Math.abs(velocityX) < MOMENTUM_CUTOFF) return;

    const step = () => {
      if (!scrollNode) return;
      const beforeTop = scrollNode.scrollTop;
      const beforeLeft = scrollNode.scrollLeft;
      panBy(velocityX * FRAME_MS, velocityY * FRAME_MS);

      velocityX *= MOMENTUM_DECAY;
      velocityY *= MOMENTUM_DECAY;

      const stalled = scrollNode.scrollTop === beforeTop && scrollNode.scrollLeft === beforeLeft;
      const slow =
        Math.abs(velocityY) < MOMENTUM_CUTOFF && Math.abs(velocityX) < MOMENTUM_CUTOFF;
      momentumId = stalled || slow ? null : requestAnimationFrame(step);
    };
    momentumId = requestAnimationFrame(step);
  }

  /* -------------------------------------------------------------- gesture */

  /** Touch gives a tap focus and a click for free; synthetic events do not. */
  function completeTap(x: number, y: number) {
    const under = document.elementFromPoint(x, y);
    if (!(under instanceof HTMLElement)) return;

    const focusable = under.closest<HTMLElement>(
      'input, textarea, select, button, a[href], [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus?.();

    const click = new MouseEvent('click', {
      clientX: x,
      clientY: y,
      screenX: x,
      screenY: y,
      detail: 1,
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
    });
    synthetic.add(click);
    under.dispatchEvent(click);
  }

  function finishGesture(x: number, y: number, cancelled: boolean) {
    if (!active || !startTarget) return;
    active = false;
    cursor.pressed = false;

    firePointer(cancelled ? 'pointercancel' : 'pointerup', startTarget, x, y, 0);
    fireTouch(cancelled ? 'touchcancel' : 'touchend', startTarget, x, y);

    if (!cancelled && !moved && performance.now() - startTime < TAP_DURATION) {
      completeTap(x, y);
    }
    // A flick that nothing claimed carries on under its own momentum.
    if (!cancelled && !claimed && moved && performance.now() - lastTime < 90) fling();

    startTarget = null;
    moved = false;
  }

  /** A gesture that leaves the frame has to be seen through: touch captures implicitly. */
  function onWindowBlur() {
    if (active) finishGesture(lastX, lastY, true);
  }

  function onEvent(event: Event) {
    if (!enabled.value || synthetic.has(event)) return;

    // Track the fingertip even outside the frame, so it can be hidden on exit.
    if (event.type === 'pointermove' && (event as PointerEvent).pointerType === 'mouse') {
      const move = event as PointerEvent;
      cursor.x = move.clientX;
      cursor.y = move.clientY;
      // Stay visible while dragging, even past the bezel.
      cursor.visible = active || inRoot(event.target);
    }

    // Once a finger is down, every event belongs to that gesture wherever it lands
    //, releasing over the bezel must still deliver touchend.
    if (!active && !inRoot(event.target)) return;

    // The compatibility mouse chain is replaced wholesale.
    if (MOUSE_EVENTS.includes(event.type) || event.type === 'dragstart') {
      suppress(event);
      return;
    }

    const pointer = event as PointerEvent;
    if (pointer.pointerType !== 'mouse') return;

    if (event.type === 'pointerdown') {
      if (pointer.button !== 0) return;
      suppress(event);
      stopMomentum(); // touching a moving list stops it

      active = true;
      moved = false;
      claimed = false;
      startTarget = event.target as HTMLElement;
      startX = lastX = pointer.clientX;
      startY = lastY = pointer.clientY;
      startTime = lastTime = performance.now();
      velocityX = velocityY = 0;
      pointerId = pointer.pointerId;

      const action = resolveTouchAction(startTarget);
      allowY = action === 'auto' || action === 'manipulation' || action.includes('pan-y');
      allowX = action === 'auto' || action === 'manipulation' || action.includes('pan-x');
      scrollNode = action === 'none' ? null : findScrollable(startTarget);

      cursor.x = startX;
      cursor.y = startY;
      cursor.visible = true;
      cursor.pressed = true;

      const down = firePointer('pointerdown', startTarget, startX, startY, 1);
      const touch = fireTouch('touchstart', startTarget, startX, startY);
      claimed = down.defaultPrevented || touch.defaultPrevented;
      return;
    }

    if (event.type === 'pointermove') {
      suppress(event);
      if (!active || !startTarget) return; // no hover without contact
      if (pointer.buttons === 0) {
        // The release happened where no pointerup reached us.
        finishGesture(pointer.clientX, pointer.clientY, false);
        return;
      }

      const x = pointer.clientX;
      const y = pointer.clientY;
      const dx = x - lastX;
      const dy = y - lastY;
      const now = performance.now();
      const dt = now - lastTime;

      if (Math.abs(x - startX) > TAP_MOVE_TOLERANCE || Math.abs(y - startY) > TAP_MOVE_TOLERANCE) {
        moved = true;
      }
      if (dt > 0) {
        velocityX = dx / dt;
        velocityY = dy / dt;
      }
      lastX = x;
      lastY = y;
      lastTime = now;

      // Touch keeps targeting the element the gesture started on.
      const movePointer = firePointer('pointermove', startTarget, x, y, 1);
      const moveTouch = fireTouch('touchmove', startTarget, x, y);
      // preventDefault is how a component says "this gesture is mine"; once it
      // has, it stays claimed for the rest of the drag.
      if (movePointer.defaultPrevented || moveTouch.defaultPrevented) claimed = true;

      if (!claimed && moved) panBy(dx, dy);
      return;
    }

    if (event.type === 'pointerup' || event.type === 'pointercancel') {
      suppress(event);
      finishGesture(pointer.clientX, pointer.clientY, event.type === 'pointercancel');
    }
  }

  const types = [...POINTER_EVENTS, ...MOUSE_EVENTS, 'dragstart'];

  onMounted(() => {
    for (const type of types) {
      window.addEventListener(type, onEvent, { capture: true, passive: false });
    }
    window.addEventListener('blur', onWindowBlur);
  });

  onBeforeUnmount(() => {
    cursor.visible = false;
    stopMomentum();
    for (const type of types) {
      window.removeEventListener(type, onEvent, { capture: true });
    }
    window.removeEventListener('blur', onWindowBlur);
  });

  return { cursor };
}
