# Using with Capacitor

The library has no native dependencies and no plugin to register, so it drops into a
[Capacitor](https://capacitorjs.com/) app the same way it drops into any Vue app. Build the web
app as usual and copy it across.

This page covers the handful of places where the library expects something from a webview, and
what it already does for you. Setting Capacitor itself up is
[their documentation's job](https://capacitorjs.com/docs).

## Safe areas

Sheets and pickers already pad themselves with `env(safe-area-inset-bottom)`, so a sheet's
buttons never land under the home indicator. For that inset to be non-zero, the webview has to
be told to extend under the system UI:

```html
<meta name="viewport" content="viewport-fit=cover, width=device-width, initial-scale=1" />
```

Your own screens can use the same variables:

```css
.screen { padding-top: env(safe-area-inset-top); }
```

## Haptics

The gesture components call `navigator.vibrate()` at the moments a phone would tap you: on
lift, on each reorder swap, when a pull arms, on a switch toggle, and when a PIN completes.

**That API does nothing on iOS**, and is often unavailable in an Android webview too. Every
component that vibrates also emits an event at the same moment, so the built-in call can be
turned off and replaced with a native one:

```ts
provideFormConfig(() => ({ haptics: false }));
provideDialogConfig(() => ({ haptics: false }));
```

```vue
<Reorder
  :haptic-on-lift="false"
  :haptic-on-swap="false"
  @start="onLift"
  @target-change="onSwap"
/>

<PullToRefresh :haptic-on-arm="false" @armed="onArm" />
<PinInput :haptic-on-complete="false" @complete="onComplete" />
```

The events exist for exactly this reason. Wire them to whichever haptics API you have.

## The hardware back button

`useNavigation` keeps its own history stack, which is what lets `back()` reverse the transition
direction you arrived with. Point Android's back button at it and a hardware back looks like a
swipe back:

```ts
const { back, canGoBack } = useNavigation();

// in your Capacitor back-button handler
if (canGoBack.value) back();
```

## The keyboard

Two things the controls already do: the text inputs and `PinInput` use a `16px` font on the
real input, which stops iOS zooming the page on focus, and each control sets `inputmode` and
`enterkeyhint` so the right keyboard appears.

What the library cannot know is how much of the screen the keyboard is covering. If you have
that height, apply it to your own layout, the components will reflow with it.

## Overscroll

A webview bounces at the edges of a scroller, which competes with a pull-to-refresh gesture.
`PullToRefresh` claims `overscroll-behavior-y: contain` on its scroller when it mounts, rather
than when a pull starts, because by then the browser may already own the gesture. Turning that
off with `:lock-overscroll="false"` gives the bounce back.

## What you do not need

- **No platform detection.** Nothing branches on iOS versus Android.
- **No wrapper components.** These are ordinary Vue components; plugins, stores and the router
  compose around them normally.
- **No native styling bridge.** The defaults are plain CSS, changed through
  [configuration](/guide/configuration).

## Testing on a desktop

Gesture paths are hard to exercise with a mouse. The
[playground](https://matpulis.github.io/native-work/playground/) has a touch-input mode that turns
mouse events into the synthetic touch sequence a finger produces, including drag-to-scroll with
momentum. For behaviour that depends on real `touch-action`, Chrome's device toolbar generates
genuine touch events.
