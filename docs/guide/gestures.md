# Gestures

The gesture components are the reason this library exists. This page explains what they do
under the hood, because the behaviour is easier to trust once you know how it is produced.

## Pointer events, with a touch path

Most components track pointer events, which cover mouse, pen and touch uniformly. Two of them -
`PullToRefresh` and the `Calendar` range drag, keep a **separate touch path** and ignore
touch-type pointer events.

The reason is scroll-stealing: when a browser decides an in-progress drag is really a scroll, it
fires `pointercancel` and stops delivering pointer events, killing the gesture mid-way.
`touchmove` keeps firing regardless, and calling `preventDefault()` on it stops the scroll from
ever starting. Where a gesture competes with scrolling, touch events win.

## Claiming a gesture

A component signals that a gesture is *its own* by calling `preventDefault()`, the same signal
the browser reads. Anything that wants to know whether the page should scroll can watch the
same flag.

`touch-action` is honoured too: the switch track is `touch-action: none` so dragging its thumb
never scrolls the list underneath, and the calendar grid is `pan-y` so it can page horizontally
while the page still scrolls vertically.

## Long press

`Reorder` and the `Calendar` range selection start on a long press (default ~250-280ms). The
timer is cancelled if the finger moves more than a few pixels first, so a quick swipe still
scrolls or pages instead of picking something up.

## Auto-scroll

`Reorder` scrolls the nearest scrollable ancestor when a dragged item approaches an edge,
because a list longer than the screen is otherwise impossible to reorder. Scroll delta is folded
back into the drag offset so the item stays under your finger while the list moves beneath it.

## Momentum and settling

Everything that moves settles with `cubic-bezier(0.32, 0.72, 0, 1)`, a curve that decelerates
the way native scrolling does. Sheets and drawers also consider **velocity**: a fast flick
dismisses even if the sheet has not passed its distance threshold.

## Haptics

Gestures fire `navigator.vibrate()` at the moments a phone would tap you: on lift, on each
reorder swap, when a pull arms, on a switch toggle, per wheel row, on PIN completion.

That API does nothing on iOS. In a Capacitor app, turn the built-in calls off and drive the
Haptics plugin from the events instead, see [using with Capacitor](/guide/capacitor#haptics).

## Keyboard equivalents

Every gesture has one, because a drag is not accessible on its own:

| Gesture | Keyboard |
| --- | --- |
| Reorder a list | Space to pick up, arrows to move, Space to drop, Escape to cancel |
| Slider | Arrows, PageUp/PageDown, Home/End |
| Switch | Space, or arrows for on/off |
| Radio group | Arrows within the group, one tab stop |
| Time wheel | Arrows per column |
| Calendar | Tap targets are buttons; Escape closes the sheet |

`Reorder` also announces moves through a live region, so a screen reader hears
"Moved Crimson Sky to position 3 of 12".

## Testing without a phone

The [playground](https://matpulis.github.io/native-work/playground/) has a touch-input mode that
converts mouse events into a full synthetic touch sequence, pointer events with
`pointerType: 'touch'`, matching touch events, and drag-to-scroll with momentum. It is the
quickest way to exercise the touch paths on a desktop.

For anything that depends on real `touch-action` semantics, use Chrome's device toolbar, which
generates genuine touch input.
