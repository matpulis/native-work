---
layout: home

hero:
  name: "@nativework/core"
  text: "Native-feeling apps, built with the web"
  tagline: A Vue 3 component framework for mobile experiences that behave like the real thing, gestures, physics and haptics included. Ships straight into Capacitor.
  image:
    src: /media/banner.svg
    alt: nativework
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: Components
      link: /components/
    - theme: alt
      text: GitHub
      link: https://github.com/matpulis/native-work

features:
  - icon: 📱
    title: Built for the phone, not the desktop
    details: Bottom sheets that follow your thumb, lists you drag to reorder, pull-to-refresh that holds until your promise settles. Real gesture handling on pointer and touch events, not CSS approximations.
    link: /guide/gestures
    linkText: How the gestures work
  - icon: ⚡
    title: Made for Capacitor
    details: A plain Vue library with no native dependencies, so it drops into a Capacitor, Ionic or PWA shell unchanged. Safe areas, haptics and the hardware back button are all accounted for.
    link: /guide/capacitor
    linkText: Using with Capacitor
  - icon: ✅
    title: Forms that validate themselves
    details: Every control takes a Zod schema, standalone with v-model, or bound to a form by name. Cross-field rules and server errors land on the right field.
    link: /guide/forms
    linkText: Forms and validation
  - icon: 🎛️
    title: One config, not a hundred props
    details: Three config objects drive the type scale, every form control and every dialog. Override globally or per subtree, reactively, without touching a component.
    link: /guide/configuration
    linkText: Configuration
---

## Install

```bash
pnpm add @nativework/core
```

```ts
import { Button, TextField, DatePicker } from '@nativework/core';
import '@nativework/core/style.css';
```

## What it is

A component framework for building **native-like mobile experiences with web technology**. The
components handle the parts that are hard to get right in a webview, long-press and drag,
momentum, rubber-banding, focus and scroll locking, haptic feedback, safe areas, so an app
built with them feels like an app rather than a website in a shell.

It is a plain Vue 3 library. No native code, no build plugin, no runtime beyond Vue. That makes
it a natural fit for **[Capacitor](/guide/capacitor)**, Ionic, Cordova, or a plain
installed PWA, and it works just as well in a normal browser tab.

<div class="tip custom-block" style="padding-top: 8px">

Prefer to poke at it first? The [playground](https://matpulis.github.io/native-work/playground/)
runs every component in a phone frame, with a touch-input mode that turns your mouse into a
finger.

</div>
