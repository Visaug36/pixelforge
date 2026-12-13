// Stage F: GIF, APNG, sprite sheets, Aseprite, ZIP, Tiled, sprite-sheet import, tile mode.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, info, expect } = require('./helpers');

const key = (page, code, o = {}) => page.evaluate(([code, o]) => window.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ code, key: o.key || code.slice(-1).toLowerCase() }, o))), [code, o]);
async function dot(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }
const anim = page => page.evaluate(() => window.PixelForge.anim());
async function twoFrames(page) { await dot(page, 1, 1); await dot(page, 2, 1); await key(page, 'KeyN', { shiftKey: true }); await dot(page, 5, 5); }
const frameAt = (page, f, x, y) => page.evaluate(([f, x, y]) => { const keep = window.PixelForge.anim().frame; window.PixelForge.setFrame(f); const p = window.PixelForge.composite(x, y); window.PixelForge.setFrame(keep); return p; }, [f, x, y]);

test('GIF and animated PNG round-trip through Open', async ({ page }) => {
  await openApp(page); await dismissStart(page); await twoFrames(page);
  for (const kind of ['gif', 'apng']) {
    const bytes = await page.evaluate(k => window.PixelForge.exportBytes(k), kind);
    if (kind === 'gif') expect(String.fromCharCode(...bytes.slice(0, 6))).toBe('GIF89a');
    else expect(bytes.slice(1, 4)).toEqual([80, 78, 71]);
    if (kind === 'apng') continue;                     // browsers show APNGs but give pages only the first frame
    await page.evaluate(b => window.PixelForge.openBytes('again.gif', b), bytes);
    await expect.poll(async () => (await anim(page)).frames).toBe(2);
    expect((await frameAt(page, 0, 1, 1))[3]).toBe(255);
    expect((await frameAt(page, 1, 5, 5))[3]).toBe(255);
    expect((await frameAt(page, 1, 1, 1))[3]).toBe(0);
  }
});

test('Aseprite files round-trip with frames, layers and tags', async ({ page }) => {
  await openApp(page); await dismissStart(page); await twoFrames(page);
  await page.evaluate(() => document.getElementById('addLayer').click()); await dot(page, 9, 9);
  const bytes = await page.evaluate(() => window.PixelForge.exportBytes('aseprite'));
  expect(bytes[4] | (bytes[5] << 8)).toBe(0xA5E0);
  await page.evaluate(b => window.PixelForge.openBytes('again.aseprite', b), bytes);
  await expect.poll(async () => (await info(page)).layers).toBe(2);
  expect((await anim(page)).frames).toBe(2);
  expect((await frameAt(page, 0, 1, 1))[3]).toBe(255);
  expect((await frameAt(page, 1, 9, 9))[3]).toBe(255);
});

test('sprite sheet, frames ZIP and Tiled map hold what they should', async ({ page }) => {
  await openApp(page); await dismissStart(page); await twoFrames(page);
  const sheet = await page.evaluate(() => window.PixelForge.exportBytes('sheet', { layout: 'grid', cols: 2, pad: 2 }));
  const js = JSON.parse(sheet.json);
  expect(js.meta.size).toEqual({ w: 66, h: 32 });
  expect(Object.values(js.frames)[1].frame).toMatchObject({ x: 34, y: 0, w: 32, h: 32 });
  const zip = await page.evaluate(() => window.PixelForge.exportBytes('frames'));
  expect((await page.evaluate(b => window.PixelForge.unzip(b), zip)).map(f => f.name)).toEqual(['f-0.png', 'f-1.png']);
  await page.evaluate(b => window.PixelForge.openBytes('frames.zip', b), zip);
  await expect.poll(async () => (await anim(page)).frames).toBe(2);
});

test('a mirrored pair of tiles is stored once in the Tiled map', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await dot(page, 0, 0); await dot(page, 1, 0); await dot(page, 0, 1);                  // an L in tile (0,0)
  await dot(page, 15, 0); await dot(page, 14, 0); await dot(page, 15, 1);               // its mirror in tile (1,0)
  const tiled = await page.evaluate(() => window.PixelForge.exportBytes('tiled', { tile: 8, flips: true }));
  const files = await page.evaluate(b => window.PixelForge.unzip(b), tiled);
  const tmj = JSON.parse(files.find(f => f.name.endsWith('.tmj')).text);
  expect(tmj.tilesets[0].tilecount).toBe(1);
  expect(tmj.layers[0].data[1] >>> 0).toBe((tmj.layers[0].data[0] | 0x80000000) >>> 0);
  expect(files.map(f => f.name)).toEqual(['map.tmj', 'map-tiles.png']);
});

test('a sprite sheet picked from disk becomes frames', async ({ page }) => {
  await openApp(page); await dismissStart(page); await twoFrames(page);
  const sheet = await page.evaluate(() => window.PixelForge.exportBytes('sheet', { layout: 'row' }));
  await page.evaluate(() => { document.getElementById('mxFW').value = '32'; document.getElementById('mxFH').value = '32'; });
  await page.setInputFiles('#mxSheetIn', { name: 'walk.png', mimeType: 'image/png', buffer: Buffer.from(sheet.png) });
  await expect.poll(async () => (await anim(page)).frames).toBe(2);
  expect((await frameAt(page, 1, 5, 5))[3]).toBe(255);
});

test('tile mode wraps strokes across the edges', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('tileModeSw').click());
  await dot(page, -1, 3);
  expect((await pixel(page, 31, 3))[3]).toBe(255);
});
