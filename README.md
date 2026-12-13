<p align="center"><img src="docs/brand/crew.svg" alt="The eight PixelForge workshop buddies" width="560"></p>

# PixelForge

**A cozy, single-file pixel-art studio that runs entirely in your browser: no install, no server, no account, no internet.**

PixelForge is one self-contained `index.html`. Download it, double-click it, and it opens in Chrome, Edge, Firefox or Safari on Windows, macOS, Linux, ChromeOS, Android, iPhone or iPad, fully offline. Everything (canvas engine, colour wheel, layers, undo, exports, art, icons and the pixel font) is hand-written vanilla HTML, CSS and JavaScript with **zero dependencies**, and it never makes a network request.

> PixelForge 2.0 is being built in stages. Stage A brought the new look, three styles, eight workshop buddies, touch and pen support and cross-platform shortcuts. Stage A2 added huge and infinite canvases, many more shapes and brushes, and rulers, guides and perspective. Stage B added selections and transforms. Stage C (this version) adds animation. Later stages add selection, animation, palettes, game-dev export, and the Map, Character, Building, Voxel and Lore studios.

---

## ✨ Features

### Styles and buddies
- **Three styles**, picked in Settings: **Ember Workshop** (cozy dark, the default), **Paper Atelier** (light) and **Arcade Grove** (neon). Settings can also follow your system's light or dark mode.
- **Eight workshop buddies**: Emby, Clank, Kilnie, Hammy, Cinder, Goldie, Blip and Pyra. Your buddy is the logo and the favicon, and hops when you save or export (you can turn that off).
- A hand-drawn **pixel icon set** for every tool, a **pixel font** for headings, a pixel cursor, a start screen with templates and a short, skippable first-run tour.

### Canvas and tools
- Boards from **3×3 up to 8192×8192**, or an **infinite canvas** with no edges that grows wherever you draw. Smooth pan and zoom, HiDPI-sharp. Templates include a 4096×4096 world map.
- Only the parts you draw on use memory, so a huge, mostly empty map stays light. Filling a whole 4096×4096 board takes well under a second on a laptop, and undo is instant.
- Pencil, eraser, fill, eyedropper, line and **curve** (drag, then bend), plus flip and rotate.
- **Shapes** (`U`, or their own keys): rectangle, rounded rectangle, ellipse, triangle, diamond, polygon (3 to 16 sides), star (3 to 16 points), heart, arrow, speech bubble and spiral. Each draws as an outline (1 to 8 pixels thick) or filled, with crisp pixel-perfect edges.
- **Brushes**: square or round tips from 1 to 16 pixels, and styles: solid, **pattern** (checker, stripes, dots, cross-hatch and more), **dither** (Bayer, adjustable), **texture** (grass, bricks, stone, wood, water, clouds, drawn in shades of your colour) and **scatter**. **Jitter** adds a little natural variation.
- **Fills**: solid, pattern, dither, texture, or a **gradient** from your colour to a second one (smooth or dithered); drag to set its direction.
- **Rulers and guides**: drag from a ruler to add a guide, drag it back to remove it. With **Snap** on, brushes and shapes stick to guides.
- **Perspective guides**: 1-point, 2-point (drag the vanishing points) and **isometric** (2:1 pixel lines). Lines lock to the perspective when they're close to it, which makes buildings and scenes easy.
- Custom HSV colour wheel, RGB sliders, HEX / RGB / HSL / alpha inputs, palette and recent colours.
- Layers (add, duplicate, reorder, hide, opacity) and 100-step undo / redo.

### Selection and transform
- **Select** (`M`), **Lasso** (`Q`) and **Magic wand** (`W`, touching or anywhere, with a colour tolerance). Hold `Shift` to add and `Alt` to take away, or pick New / Add / Cut in the tool bar. Select all, deselect and invert.
- While something is selected, every tool only paints inside it.
- **Move** (`V`) lifts the selection so you can drag it or nudge it with the arrow keys; it lands when you press `Enter`, switch tools or click outside.
- **Copy, cut and paste** inside PixelForge, **paste pictures** from the system clipboard, and paste as a new layer.
- **Flip**, **rotate 90°**, **scale** (nearest-neighbour, so pixels stay crisp) and **free rotation** with a smooth pixel-art mode in the style of RotSprite (upscale with Scale2x, turn, then shrink back).
- **Resize the canvas** around any of nine anchor points, **crop to the selection** and **trim** empty edges.

### Animation
- A **timeline** (the film-strip button) with frames you can add, duplicate, delete and reorder, each with its own duration, or set a speed for all of them in frames per second.
- **Play / pause** with loop, ping-pong or once, and a floating **preview** window that keeps looping while you draw.
- **Onion skin**: earlier frames show tinted red and later ones blue, up to 5 each way, with adjustable strength.
- **Tags** name ranges of frames ("idle", "run", "jump") in one file; click a tag to play only that part, right-click to remove it.
- **Linked cels**: a layer can share its pixels with the previous frame, so a background drawn once shows in every frame.
- Undo works across frames and jumps to the frame it changes. A 64×64 animation with 60 frames steps through every frame in well under a second.

### Pro drawing tools
- **Mirror drawing**: across a vertical line, a horizontal line, or both for four-way symmetry. Drag the mirror line to move it.
- **Pixel-perfect pencil** takes back the extra corner pixels a hand-drawn line leaves, so curves stay one pixel thin.
- **Shade** (`K`) steps a pixel one shade lighter or darker (pick which in the tool bar), following your palette when the colour is in it. **Spray** (`Y`) sprinkles dots while you hold.
- **Blend modes** per layer: normal, multiply, screen, overlay, add, darken, lighten and difference, plus **locked layers** and **layer groups** you can hide or show in one click.
- **Replace a colour** (with tolerance) and **add an outline** around your art, on one frame or every frame.
- **Custom brush** from a selection, stamped in its own colours or tinted to yours.
- **Reference picture** to trace over, under or over the art, with its own opacity. It's saved with the project and never exported.
- **Grid options**: the pixel grid on or off, plus a tile grid (like 8×8 or 16×16) in a colour you pick.

### Palettes
- The **Palettes** button on the palette card opens presets, files and palette tools. The card shows the palette's name and how many colours it has.
- **Presets**: PICO-8, Sweetie 16, Endesga 32, Game Boy (green), NES, PixelForge Cozy 12 and the PixelForge default.
- **Load** `.gpl` (GIMP, Aseprite), `.hex` (Lospec), `.pal` (JASC and Microsoft RIFF), `.txt` (Paint.NET), `.ase` (Adobe Swatch Exchange), `.aco` (Photoshop) or a picture. A small strip keeps its colours in order; a photo is reduced to its 32 main colours. You can also drop a palette file on the palette card.
- **Save** the palette as `.gpl`, `.hex`, `.pal`, `.txt`, `.ase`, `.aco` or a PNG strip.
- **Sort** by hue, lightness or saturation, or reverse it. **Remove colours** that aren't in the art.
- **Ramps** between two colours, with optional hue shifting (shadows lean cool, lights lean warm).
- **Take the palette from your art** (up to the number of colours you choose, using median cut) or **put your art on the palette**, with optional ordered dithering, as one undo step.
- **Paint only with palette colours** (indexed mode): every stroke snaps to the nearest palette colour. Double-click a swatch to change it; in this mode the art that uses it changes too.

### Library
- One project holds many assets. The **Library** button (left of the size chip, or `Ctrl+Shift+L` / `⌘⇧L`) opens a panel with folders (folders inside folders too), favourites, tags, a search box, a filter by kind, and thumbnails.
- Click an asset to edit it. **New canvas** adds a new sprite to the library instead of replacing your drawing, unless the current one is still blank.
- Each asset's **⋯** menu: open, rename, duplicate, move to a folder, tags, favourite, use a sprite as a **tileset** (with its tile size), save it as a file, or delete it (it tells you if something else uses it).
- **Add files** brings in PixelForge projects, asset packs, pictures, GIFs and Aseprite files as new assets, without leaving what you're drawing. Dropping files on the panel works too. **Save these as a pack** writes the assets you're looking at to one `.pfpack.json` file.
- The studios in later stages (maps, characters, buildings, voxels, lore) all read from this library, so changing a sprite updates everything that uses it.
- Projects are saved in format 5. Older projects open as one sprite in a new library.

### Map Studio
- **New map** in the library opens the Map Studio with a 40 × 30 map, the original **starter tiles** (grass, flowers, paths, water, sand, stone, brick, wood, fences, trees, rocks, bushes, a sign, a chest, a roof and an animated torch) and two ready auto-tile terrains, water and dirt path.
- **Layers**: Ground, Decoration, Walls, Overhead, Collision and Objects to start with; add, rename (double-click), hide, dim the others, or remove tile layers.
- **Tools**: tile brush (`B`), random tiles (`N`) for natural grass and stones, rectangle (`R`), fill (`G`), eraser (`E`), pick a tile (`I`), objects (`O`) and pan (`H` or hold `Space`). Drag across several tiles in the tileset to paint them as a **stamp**.
- **Auto-tiling**: paint a terrain and its edges and corners fix themselves. A terrain needs only **five drawn tiles** (a lone patch, a full tile, left-right edges, top-bottom edges and inside corners); PixelForge builds all 47 shapes from their quarters. **Make a 47-tile set** saves those shapes as a normal tileset for other engines.
- **Animated tiles**: a tile can play other tiles in turn (the starter water and torch do).
- **Views**: top-down, side view (with parallax backgrounds from any sprite) and isometric.
- **Objects**: place any sprite from the library, or a marker (spawn points, doors, chests), with a name, a type and your own `key=value` properties. Drag to move (snaps to the grid; hold `Alt` to place freely).
- Smooth pan and zoom (mouse wheel, pinch and two-finger drag on touch) and a **minimap** you can click to jump around. Maps up to 512 × 512 tiles.
- **Export**: the whole map as a PNG, the map as JSON, or a **Tiled ZIP** with `.tmj`, `.tsj`, tileset PNGs, baked terrain tiles, collision shapes, objects with properties, tile animations, and a README with Godot and Unity steps.
- Tiles come from tileset sprites in the library, so drawing on a tileset updates every map that uses it.

### Character Studio
- **New character** in the library opens the Character Studio. Pick a **template** (human, knight, mage, robot, cat folk, chibi, monster, slime, villager), a **size** (16, 24, 32, 48 or 64 pixels) and a **view** (side, top-down with 4 directions, or isometric with 4 directions).
- Characters are **layered parts**: cape, legs, body, outfit, head, eyes, hair or hat, accessory and held item. Every built-in part is drawn by PixelForge at the real size and outlined, so each size has its own detail (16 pixels is chunky by nature).
- **Colours** by role (skin, hair, clothes, metal, eyes, accent, outline) with one-click swatches for quick palette swaps, and a **Randomize** button (`R` in the studio).
- **Your own parts**: any sprite in the library can be a part, and **Draw your own part** copies the current one into a sprite for you to draw on. A part sprite with frames plays them along with the animation.
- **Animations** shared by every character: idle, walk, run, attack and jump, in every direction, with a live preview of all directions.
- **Export** a sprite sheet + Aseprite-style JSON (a row and a tag per animation and direction), or **Make a sprite** to get a normal sprite with frames and tags in the library, ready for maps or touch-ups.
- A **character sheet** (name, bio, personality, stats, abilities, inventory, relationships, notes) is saved with the character; the Lore studio shows it too.
- Characters can be placed on maps as objects.

### Buildings and props
- **New building** in the library starts from a **house** (side view), a **cottage** (top-down), a **tower** (isometric) or an empty plot, made from the original **building kit**: brick, wood and stone walls, windows, doors, a wall lamp, a sign, roof slopes and ridges, a chimney, an awning, stairs, floors, carpet, wall and roof tops, fences, a hedge, stepping stones, a crate, a barrel, a well and isometric blocks.
- Buildings open in the same studio as maps (Floor, Walls, Details, Roof, Collision and Objects layers), so every map tool works and pieces snap to the grid.
- Drop a finished building into a map as one **object**, or with **Place a building as tiles** as a multi-tile stamp (its tiles, collision and objects copy in, with undo).
- **Props**: 18 original starter props (table, chair, bed, bookshelf, barrel, crate, chest, lamp post, signpost, well, two trees, rock, bush, flowers, mushroom, flower pot, fence) drawn by code from colour roles. **New prop** or click a prop to change its kind, size and colours, make a **colour variant** with one click, or **draw on it as a sprite**. Props can be placed on maps and in buildings.

### Voxel Studio
- **New voxel model** in the library opens a 3D studio drawn by PixelForge's own small WebGL renderer: soft shading, ambient occlusion at every corner, and a ground grid. It starts with a little posable figure.
- **Tools**: add (`B`), remove (`E`, or hold `Alt`), paint (`P`), fill one colour (`G`), box between two clicks (`U`), line (`L`), pick a colour (`I`) and orbit (`O`). Right-drag orbits with any tool, `Shift`+drag pans, the wheel or a pinch zooms. **Mirror** left/right and front/back.
- **Colours** come from a palette you can change (double-click a colour), or copy the drawing's palette in one click.
- **Parts** (like head, body, arms and legs) each have a pivot. **Pose and animate** turns parts with tilt, turn and roll sliders across poses you can add, remove and play.
- **Render to pixel art**: make sprites from 4 isometric angles, 8 angles, 4 side angles or from the top, at 16 to 64 pixels, with an outline, for one pose or every pose. They land in the library as one sprite with a tag per angle, ready for the 2D studios.
- **Export** MagicaVoxel `.vox`, `.obj` with an `.mtl` (one material per colour), `.glb` (one node per part, vertex colours) and a PNG render. `.vox` files can be added back through the library.
- 3D needs WebGL. Browsers without it show a message, and the rest of PixelForge works as usual.

### Lore and stories
- **Lore & stories** in the library opens one studio for your world's writing. Start an entry from a template: hero, villain, townsfolk, town, dungeon, kingdom, guild, creature, item, event, magic system, technology, language, or a blank one.
- Every entry has a name, a one-line summary, **rich text** (bold, italic, headings, lists, quotes), **fields** you can rename, add and remove, a **picture** from any studio (sprite, character, building or voxel model), **tags**, and **links** to other entries ("lives in", "parent of", "member of", "enemy of" and more). Make up your own kinds of entry, like "Planet" or "Spell".
- Type **@** in any text to mention another entry. The mention is a link; the other entry shows it under "Linked from", and you can make a new entry right from the @ list.
- A character entry can link to a Character Studio character and shows its character sheet. In the Character Studio, **Open its lore entry** makes or opens it.
- **Web** shows every entry and link as a relationship web you can drag around. **Family tree** is built from parent, child and spouse links. **Timeline** lists every entry with a year, oldest first, with who and where it touches.
- **Map pins**: pin an entry on any map, and click a pin to open the entry. In the Map Studio, any object can point at a lore entry; it gets a little pin, and **Open its lore** (or double-clicking it with the object tool) opens it.
- **Stories** are written in chapters, with @mentions, art from the library and **map snapshots** dropped right into the text. **Storyboard pages** lay out comic panels from your art with speech bubbles and captions, and save as a PNG.
- Lore and stories are library assets, so they go in folders, packs and project files like everything else. Text is stored as plain, cleaned HTML; anything pasted comes in as plain text.

### Worlds
- The **globe** button (and **Your worlds** on the start screen) opens the worlds dashboard. A project holds as many worlds as you like; everything you make belongs to one, and folders work inside it.
- **World cards** with a cover (a map, character or sprite you choose), favourites, tags, and a count of what's inside. **Recent** and **Favourites** rows show what you touched last across all worlds.
- **Search everything**: names, tags, folders, lore text, stories, character sheets and map objects in every world. Opening a result switches to its world.
- **World overview**: its map, main characters, timeline and stories at a glance, then everything in it grouped by kind. Rename it, describe it, choose a cover, open its library or its lore.
- **Move** things between worlds by dragging them onto another world, or tick them and use **Move to** (works with touch too).
- **New world** starts empty or from a template: **Fantasy kingdom**, **Sci-fi station** or **Platformer game**, each made of normal maps, characters, lore and stories you can change.
- **Duplicate** a world, **Back up to a file** (`.pfworld.json`, one file with everything in it), and **Restore a backup** (also from the library's **Add files** or the Open button).
- The library and the lore studio show the current world; the library's world menu can show all worlds.
- Storage: autosave keeps small projects in the browser's quick storage and moves big ones to its on-device database (IndexedDB) automatically. Backing worlds up to files is still the safest way to keep them.

### Export everything
- **Any lore entry or story** exports from its side panel as **PDF**, **Markdown**, **HTML** or **JSON**. Character entries also print as a **card**.
- **Character cards**: printable PDF cards, four to an A4 page, with the portrait, summary and sheet. From a character (Character Studio, Sheet tab) or for a whole world.
- **A whole world** exports from its overview as:
  - a **ZIP** with folders: `maps/` (PNG and JSON), `sprites/` (PNG, and GIF for animations), `characters/`, `buildings/`, `props/`, `voxels/` (`.vox` and PNG), `lore/<kind>/` and `stories/` as Markdown with their pictures in `images/`, plus a README, the offline wiki and a world backup;
  - a **world book** PDF: cover, contents, every map, character cards, all lore by kind, the timeline and every story with its storyboards;
  - an **offline wiki**: one HTML file with a sidebar, search, clickable @mentions, map pins and a timeline. It needs no internet and no other files.
- **Everything comes back in**: every PDF, Markdown, HTML and ZIP that PixelForge writes carries its data inside, so adding it from the library's **Add files** (or **Open**) brings back the entry, story or whole world. The PDF writer is PixelForge's own (Helvetica text and lossless pixel-art pictures).

### Command palette, shortcuts and history
- **Ctrl+K** (Windows, Linux, ChromeOS) or **⌘K** (Mac), or the search button, opens the **command palette**: every tool, shape, studio, "new" action, export, setting and style, plus anything in your library or any world by name. Arrow keys and Enter, or click. Your recent commands come first.
- **Change shortcuts…** (in the palette or Settings): press Set, then any keys. Your shortcuts win over the built-in ones and are remembered on this device. **Reset all** goes back to the defaults.
- **History** (the clock button): every step with how long ago it was. Click a step to jump back to it, or forward again; arrow keys work too.
- **Recent projects** (start screen, palette or Settings): PixelForge keeps the last 10 projects on this device (in IndexedDB), with a picture and the time. If the autosave is ever damaged, it offers the newest copy.
- **Comfort** (Settings): less motion (or follow your system), extra-strong focus rings for keyboard use, and little sounds (off by default). A **skip link** is the first thing Tab reaches.
- Your buddy cheers and says something when you save, export or make a world (switch it off in Settings).
- **Installable app**: when PixelForge is on an https website, Settings > **Download the hosting files** gives four small files (manifest, offline cache script and two icons) to put next to `index.html`; then switch on **Installable app**. Browsers offer to install it and it opens offline. Double-clicking `index.html` on your computer needs none of this.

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
- **Old projects still open.** PixelForge 1.x and Stage A files and autosaves are checked and upgraded to the new format. A broken or oversized file is refused with a message, and your canvas stays as it was.
- Project files store only the 64×64 pieces of the canvas that hold pixels (format v3), so big maps stay small. When a board is too big for the browser's quick storage, autosave keeps it in the browser's larger on-device database (IndexedDB) instead.

### Export
- **PNG** (transparent) and **JPEG** at 1× / 2× / 4× / 8× / 16×. Very big boards export at the largest scale browsers allow, and an infinite canvas exports just the area you drew on.
- Code: **JSON**, **CSS** (`box-shadow`), **SVG**, **JS array** and standalone **HTML**, for drawings up to 256×256.
- **GIF, sheets, Aseprite, tiles…** opens more formats:
  - **Animated GIF** and **animated PNG**, at any scale, for all frames or one tag, following the loop mode (ping-pong and play-once included).
  - **Each frame as a PNG** in a ZIP, and a single **WebP** picture where the browser can make one.
  - **Sprite sheet** in one row, one column or a grid, with a gap, plus **JSON** in the Aseprite style (hash or array, with frame durations and tags), as a ZIP or the PNG alone.
  - **Aseprite file** (`.aseprite`) with layers, blend modes, opacity, frame durations, linked frames and tags.
  - **Tilemap for Tiled**: the art is cut into tiles, each different tile is kept once (mirrored copies can reuse a tile), and you get a tileset PNG and a `.tmj` map in a ZIP.
- **Open** also takes GIFs (every frame), Aseprite files (`.aseprite` and `.ase`, including indexed and grayscale sprites), pictures, and ZIPs of PNG frames. Drop a file on the drawing to open it, or drop a picture to add it as a layer.
- **Bring in a sprite sheet**: pick an image, give the frame size, gap and frame time, and it becomes frames.
- **Tile mode** (in the rulers menu) shows the drawing repeated around itself, and strokes wrap across the edges, for seamless textures.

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
| Rulers on / off | `Shift+R` | `⇧R` |
| Asset library | `Ctrl+Shift+L` | `⌘⇧L` |
| Command palette | `Ctrl+K` | `⌘K` |
| Previous / next frame | `,` / `.` | `,` / `.` |
| Play / pause animation | `Shift+Enter` | `⇧↩` |
| New frame / onion skin | `Shift+N` / `J` | `⇧N` / `J` |
| Select all / Deselect | `Ctrl+A` / `Ctrl+D` | `⌘A` / `⌘D` |
| Invert selection | `Ctrl+Shift+I` | `⌘⇧I` |
| Copy / Cut / Paste | `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | `⌘C` / `⌘X` / `⌘V` |
| Paste as new layer | `Ctrl+Shift+V` | `⌘⇧V` |
| Scale and rotate | `Ctrl+T` | `⌘T` |

Same on every computer: `B` pencil · `E` eraser · `G` fill · `I` eyedropper · `L` line · `C` curve · `U` shapes · `M` select · `Q` lasso · `W` magic wand · `V` move · `R` rectangle · `O` ellipse · `T` triangle · `D` diamond · `P` polygon · `S` star · `H` heart · `A` arrow · `Y` spray · `K` shade · hold `Space` to pan · `[` / `]` brush size · `0` fit zoom · `X` swap to transparent · right-click to erase · `?` shortcuts · `Delete` clears the selection · arrows nudge it · `Enter` places moved pixels · `Esc` cancels a curve or gradient, deselects and closes dialogs.

---

## 🧪 Tests (dev-only)

The `tests/` folder holds Playwright tests that open `index.html` straight from disk in Chromium, Firefox and WebKit, plus phone-sized touch screens. They check that no network request is ever made, drawing and undo, the touch gestures, the shortcut labels, opening old projects, every shape and brush style, guides and snapping, an infinite canvas, and the speed of filling 900×900 and 4096×4096 boards. They also take the before / after screenshots in `docs/screenshots/`. GitHub runs them on every pull request (`.github/workflows/browser-tests.yml`). To run them yourself:

```
cd tests
npm ci
npx playwright install
npx playwright test
```

None of this is needed to use PixelForge.

---

## 🛠️ Built with

Plain HTML, CSS and JavaScript: no frameworks, no libraries, no CDN, no web fonts. Each layer is a sparse map of 64×64 chunks of packed RGBA (`Uint32Array`), created only where you draw. The visible result is kept per chunk, each with its own small canvas, so a stroke only redraws what it touched, and a downscaled overview draws huge boards quickly when you zoom far out. Undo stores whole chunks and shares unchanged ones, so even a giant fill undoes instantly. Projects are RLE-compressed.

## 🙏 Credits

- All art, icons, buddies and the pixel font are original to PixelForge and share its MIT license.
- The first 16 default swatches and the **PICO-8** preset are the PICO-8 palette by Lexaloffle Games.
- **Sweetie 16** by GrafxKid, **Endesga 32** by ENDESGA, the **Game Boy (green)** preset is the default palette of the bgb emulator, and the **NES** preset uses the Nintendo Entertainment System colours as listed on [Lospec](https://lospec.com/palette-list/nintendo-entertainment-system). Colour values were checked against their Lospec pages.
- **PixelForge Cozy 12** is original to PixelForge.
- The GIF, PNG/APNG, ZIP, Aseprite and Tiled writers and readers are written for PixelForge from the public format descriptions (GIF89a, the PNG and APNG specifications, PKWARE's ZIP note, Aseprite's file-format document and Tiled's JSON map format). No outside code is included.
- The textures, patterns and dither use PixelForge's own drawings; the dither follows the standard 4×4 Bayer ordered-dither matrix (a public mathematical method).

## 📄 License

[MIT](LICENSE). Do whatever you like.
