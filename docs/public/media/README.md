# Media

Assets used by the project READMEs.

- `banner.svg`, hero image, hand-authored, no capture needed.
- `*.png`, screenshots of the playground, captured by hand (see below).

## Capturing the screenshots

The READMEs reference these six files. Until they exist, those images will 404 on GitHub.

| File | Route in the playground | What to show |
| --- | --- | --- |
| `forms.png` | `/forms` → **TextField** | A few fields, one showing a validation error |
| `pickers.png` | `/pickers` | The date picker sheet open on the calendar |
| `dialog.png` | `/dialogs` | A destructive `DialogConfirm` over a dimmed screen |
| `reorder.png` | `/reorder` | Mid-drag, a row lifted with the gap open beneath it |
| `pin.png` | `/forms` → **PinInput** | The 3-3 and 2-2-2 groups, one partly filled |
| `typography.png` | `/typography` | The type scale list |

### How

```bash
pnpm dev
```

Open the app in a window wide enough for the device frame to appear (≥ 760 × 620). Each shot is
the **phone frame only**, not the whole browser window:

1. DevTools → **Inspect** → select the `.device` element.
2. Right-click the node → **Capture node screenshot** (Chrome). That crops to the frame exactly,
   at devicePixelRatio, so the corners and bezel stay crisp.
3. Save into this folder under the name above.

Keep them consistent: same window size, touch mode on (the fingertip cursor reads well in a
screenshot), and the same demo data each time.

### Optional: keep them small

```bash
npx sharp-cli --input docs/media/*.png --output docs/media --width 780
```

Roughly 780px wide keeps a two-column table sharp on GitHub without bloating the repo.
