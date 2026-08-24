# useNavigation

Programmatic navigation with a transition direction, paired with
[RouterTransition](/components/router-transition). Requires `vue-router`.

```ts
const { to, back, presentScreen, dismissScreen, canGoBack } = useNavigation();

to('details');                       // slides in from the right
to('settings', 'up');                // explicit direction
to('user', { params: { id }, direction: 'right' });
presentScreen('compose');            // modal-style, from the bottom
back();                              // reverses however you got here
```

| | |
| --- | --- |
| `to(name, optionsOrDirection?)` | Push a named route with a direction |
| `back(direction?)` | Pop, defaulting to the opposite of the last direction |
| `presentScreen(name, options?)` | Push with a modal presentation |
| `dismissScreen(direction?)` | The matching dismissal |
| `canGoBack` | Computed, whether the internal stack has anywhere to go |

Directions: `left`, `right`, `up`, `down`, `fade`, `none`.

## Why a separate stack

The composable tracks its own history so `back()` knows which direction it arrived from, the
router alone cannot tell you that. It is also what makes Android's hardware back button behave:

```ts
App.addListener('backButton', () => {
  if (canGoBack.value) back();
  else App.exitApp();
});
```

See [using with Capacitor](/guide/capacitor#the-hardware-back-button).

## Low-level control

`useNativeTransition()` exposes the transition state directly, for cases where you want to set
a direction without navigating:

```ts
const { currentTransition, setDirection, setDuration } = useNativeTransition();
setDirection('fade');
```
