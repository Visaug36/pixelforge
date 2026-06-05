# 🔥 PixelForge

**A polished, single-file pixel-art studio that runs entirely in your browser — no installs, no server, no build step.**

PixelForge is one self-contained `index.html`. Double-click it and it opens in Safari or Chrome, fully offline. The whole thing — canvas engine, custom HSV colour wheel, RGB sliders, layers, undo/redo, and every export format — is hand-written vanilla JavaScript with **zero external dependencies**.

> Dark slate "forge" aesthetic with a molten-amber accent, glassmorphic floating panels, and crisp nearest-neighbour pixels.

---

## ✨ Features

### Canvas & engine
- Boards from **3×3 up to 900×900** (presets at 16 / 32 / 64 / 128 / 256, plus custom).
- A single HTML5 `<canvas>` backed by a `Uint32Array` data model — the DOM never holds 810,000 cells.
- **Smooth 60 fps** pan & zoom even at 900×900, with Retina/HiDPI handled via `devicePixelRatio`.
- Checkerboard transparency, a faint grid that auto-hides when zoomed out, resize/crop without losing art.

### Tools
| Tool | Key | |
|---|---|---|
| Pencil | `B` | gap-free interpolated strokes, brush size 1–8 |
| Eraser | `E` | back to transparent |
| Fill / bucket | `G` | iterative scanline flood fill (handles a full 900×900 board) |
| Eyedropper | `I` | or hold `⌥` while drawing |
| Line / Rectangle / Ellipse | `L` `R` `O` | drag to preview, `⇧` to constrain, optional fill |
| Pan | hold `Space` | scroll to pan, `⌘`-scroll to zoom |

**Quality-of-life:** live brush-hover outline, **Shift-click** for straight lines, **right-click** to quick-erase, flip horizontal / vertical, rotate 90°, and a clear-layer button.

### Colour system
- A custom **HSV colour wheel** (hue ring + saturation/value square) drawn from scratch.
- **RGB sliders** with live gradient tracks, plus **HEX (6 & 8-digit), RGB, HSL** fields and an **alpha** slider — every input is live-synced in real time.
- Palette panel: default swatches, auto-tracked **recents**, and save/remove your own.

### Editing & persistence
- **Undo / redo** up to 100 steps (`⌘Z` / `⌘⇧Z`) — fast pixel-diffs for strokes, snapshots for structural changes.
- Optional **layers** (add / duplicate / reorder / visibility / opacity) that flatten correctly on export.
- **Auto-saves** to `localStorage` (restored on reload) and **Save / Open** a portable `.json` project.

### Export
- **PNG** (transparent) and **JPEG**, each at **1× / 2× / 4× / 8× / 16×** nearest-neighbour upscale.
- Copyable + downloadable code: **JSON**, **CSS** (classic `box-shadow` technique), **SVG** (run-length-merged `<rect>`s, `crispEdges`), **JS array**, and a standalone **HTML** snippet.

---

## 🚀 Usage

1. Download [`index.html`](index.html).
2. **Double-click it.** That's it — it runs offline in Safari or Chrome on macOS.

No Node, no npm, no Python, no bundler. The entire app is inline HTML + CSS + JS in that one file.

---

## ⌨️ Keyboard shortcuts (macOS)

```
B pencil   E eraser   G fill   I eyedropper   L line   R rect   O ellipse
⌘Z undo    ⌘⇧Z redo   ⌘S save project   ⌘E export image
⌘+ / ⌘− ‍zoom   0 fit zoom   [ / ] brush size   X swap transparent
Space-hold pan   ⌥-hold eyedrop   ⇧ constrain shape   ⇧-click straight line
Right-click quick-erase   ? shortcuts
```

---

## 🛠️ Built with

Plain HTML, CSS, and JavaScript — no frameworks, no libraries, no CDN. The art lives in a packed-RGBA `Uint32Array` per layer, composited into an offscreen `ImageData` buffer and blitted to the visible canvas with `imageSmoothingEnabled = false` for crisp pixels. Projects are RLE-compressed so even a 900×900 board stays tiny in storage.

## 📄 License

[MIT](LICENSE) — do whatever you like.
