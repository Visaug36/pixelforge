<p align="center"><img src="docs/brand/crew.svg" alt="The eight PixelForge workshop buddies" width="560"></p>

# PixelForge

**A cozy, single-file pixel-art studio that runs entirely in your browser: no install, no server, no account, no internet.**

PixelForge is one self-contained `index.html`. Download it, double-click it, and it opens in Chrome, Edge, Firefox or Safari on Windows, macOS, Linux, ChromeOS, Android, iPhone or iPad, fully offline. Everything (canvas engine, colour wheel, layers, undo, exports, art, icons and the pixel font) is hand-written vanilla HTML, CSS and JavaScript with **zero dependencies**, and it never makes a network request.

> PixelForge 2.0 is being built in stages. Stage A (this version) brings the new look, three styles, eight workshop buddies, touch and pen support and cross-platform shortcuts. Later stages add selection, animation, palettes, game-dev export, and the Map, Character, Building, Voxel and Lore studios.

---

## ✨ Features

### Styles and buddies
- **Three styles**, picked in Settings: **Ember Workshop** (cozy dark, the default), **Paper Atelier** (light) and **Arcade Grove** (neon). Settings can also follow your system's light or dark mode.
- **Eight workshop buddies**: Emby, Clank, Kilnie, Hammy, Cinder, Goldie, Blip and Pyra. Your buddy is the logo and the favicon, and hops when you save or export (you can turn that off).
- A hand-drawn **pixel icon set** for every tool, a **pixel font** for headings, a pixel cursor, a start screen with templates and a short, skippable first-run tour.

### Canvas and tools
- Boards from **3×3 up to 900×900**, smooth pan and zoom, HiDPI-sharp.
- Pencil, eraser, scanline fill, eyedropper, line, rectangle, ellipse, triangle, diamond, star and heart, plus flip and rotate.
- Custom HSV colour wheel, RGB sliders, HEX / RGB / HSL / alpha inputs, palette and recent colours.
- Layers (add, duplicate, reorder, hide, opacity) and 100-step undo / redo.

### Touch and pen
| Gesture | Does |
|---|---|
| One finger | Draw with the current tool |
| Two fingers | Pan and pinch-zoom |
| Two-finger tap | Undo |
| Three-finger tap | Redo |
| Long-press | Pick a colour |
| Pen | Draws; its eraser end erases. Touches are ignored while the pen is in use (palm rejection). |

A quick one-finger stroke that turns into a pinch is taken back, so zooming never leaves a stray dot.

### Saving
- **Autosave** on this device. If the browser's storage fills up, PixelForge tells you (and shows it in the status bar) instead of losing work quietly.
- **Save / Open project files** (`.json`). In Chrome and Edge this uses the system file picker and saves back to the same file; everywhere else it downloads and uploads.
- **Old projects still open.** PixelForge 1.x files and autosaves are checked and upgraded to the new format. A broken or oversized file is refused with a message, and your canvas stays as it was.

### Export
- **PNG** (transparent) and **JPEG** at 1× / 2× / 4× / 8× / 16×.
- Code: **JSON**, **CSS** (`box-shadow`), **SVG**, **JS array** and standalone **HTML**.

---

## 🚀 Usage

1. Download [`index.html`](index.html).
2. Double-click it. That's it.

---

## ⌨️ Keyboard shortcuts

PixelForge shows the right labels for your computer (you can override this in Settings). Tool keys use the key's position, so they work on any keyboard layout.

| Action | Windows / Linux / ChromeOS | Mac |
|---|---|---|
| Undo | `Ctrl+Z` | `⌘Z` |
| Redo | `Ctrl+Shift+Z` or `Ctrl+Y` | `⌘⇧Z` |
| Save project / Save as | `Ctrl+S` / `Ctrl+Shift+S` | `⌘S` / `⌘⇧S` |
| Open project | `Ctrl+O` | `⌘O` |
| Export image | `Ctrl+E` | `⌘E` |
| Zoom in / out | `Ctrl+=` / `Ctrl+-` | `⌘=` / `⌘−` |
| Zoom with the wheel | `Ctrl`+scroll | `⌘`+scroll or pinch |
| Settings | `Ctrl+,` | `⌘,` |
| Eyedropper (hold) | `Alt` | `⌥` |
| Constrain shape / straight line | `Shift` / `Shift`+click | `⇧` / `⇧`+click |

Same on every computer: `B` pencil · `E` eraser · `G` fill · `I` eyedropper · `L` line · `R` rectangle · `O` ellipse · `T` triangle · `D` diamond · `S` star · `H` heart · hold `Space` to pan · `[` / `]` brush size · `0` fit zoom · `X` swap to transparent · right-click to erase · `?` shortcuts · `Esc` closes dialogs.

---

## 🧪 Tests (dev-only)

The `tests/` folder holds Playwright tests that open `index.html` straight from disk in Chromium, Firefox and WebKit, plus phone-sized touch screens. They check that no network request is ever made, drawing and undo, the touch gestures, the shortcut labels, opening old projects, and a 900×900 fill. They also take the before / after screenshots in `docs/screenshots/`. GitHub runs them on every pull request (`.github/workflows/browser-tests.yml`). To run them yourself:

```
cd tests
npm ci
npx playwright install
npx playwright test
```

None of this is needed to use PixelForge.

---

## 🛠️ Built with

Plain HTML, CSS and JavaScript: no frameworks, no libraries, no CDN, no web fonts. The art lives in a packed-RGBA `Uint32Array` per layer, composited into an offscreen buffer and drawn to the visible canvas with smoothing off for crisp pixels. Projects are RLE-compressed.

## 🙏 Credits

- All art, icons, buddies and the pixel font are original to PixelForge and share its MIT license.
- The first 16 default swatches are the **PICO-8** palette by Lexaloffle Games.

## 📄 License

[MIT](LICENSE). Do whatever you like.
