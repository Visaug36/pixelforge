// Stage H: Map Studio. Painting tiles, auto-tile terrain, undo, views, objects, export, and live updates from tilesets.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, expect } = require('./helpers');

async function mapPoint(page, x, y) { return page.evaluate(([x, y]) => window.PixelForge.mapScreen(x, y), [x, y]); }
async function mapTap(page, x, y) { const p = await mapPoint(page, x, y); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up(); }
const cell = (page, l, x, y) => page.evaluate(([l, x, y]) => window.PixelForge.mapCell(l, x, y), [l, x, y]);
const mapPixel = (page, x, y) => page.evaluate(([x, y]) => { const c = document.getElementById('mapCanvas'), r = c.getBoundingClientRect(), d = c.width / r.width; return Array.from(c.getContext('2d').getImageData(Math.round((x - r.left) * d), Math.round((y - r.top) * d), 1, 1).data); }, [x, y]);

test('a new map starts with the starter tiles and paints with the mouse', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.locator('#mapNewBtn').click();
  await page.locator('#askInput').fill('Meadow'); await page.locator('#askOk').click();
  await expect(page.locator('#mapStudio')).toHaveClass(/show/);
  const m = await page.evaluate(() => window.PixelForge.map());
  expect(m).toMatchObject({ w: 40, h: 30, terrains: 2 });
  expect(m.layers[0].filled).toBe(1200);
  await page.evaluate(() => window.PixelForge.mapSet({ layer: 1, terrain: -1, sel: { x: 3, y: 0, w: 1, h: 1 } }));
  await mapTap(page, 5, 5);
  expect(await cell(page, 1, 5, 5)).toEqual({ ts: 0, tile: 3 });
  await page.keyboard.press('ControlOrMeta+z');
  expect(await cell(page, 1, 5, 5)).toBe(0);
});

test('auto-tile terrain shapes its edges and corners', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => window.PixelForge.newMap('Lake', 16, 12));
  await page.evaluate(() => window.PixelForge.mapSet({ layer: 1, terrain: 0, tool: 'rect' }));
  const a = await mapPoint(page, 3, 3), b = await mapPoint(page, 7, 6);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 4 }); await page.mouse.up();
  expect(await cell(page, 1, 5, 4)).toEqual({ terrain: 0, mask: 255 });
  expect(await cell(page, 1, 3, 3)).toEqual({ terrain: 0, mask: 28 });
  expect(await cell(page, 1, 7, 6)).toEqual({ terrain: 0, mask: 193 });
});

test('views, objects and exports', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => window.PixelForge.newMap('Town', 10, 8));
  await page.evaluate(() => window.PixelForge.mapSet({ layer: 0, terrain: -1, sel: { x: 0, y: 0, w: 1, h: 1 }, tool: 'fill' }));
  await mapTap(page, 2, 2);
  expect((await page.evaluate(() => window.PixelForge.map())).layers[0].filled).toBe(80);
  await page.keyboard.press('KeyO');
  await mapTap(page, 4, 4);
  expect((await page.evaluate(() => window.PixelForge.map())).objects).toBe(1);
  await page.locator('#moName').fill('Start'); await page.locator('#moName').dispatchEvent('change');
  for (const v of ['side', 'iso', 'top']) { await page.selectOption('#mapView', v); expect((await page.evaluate(() => window.PixelForge.map())).view).toBe(v); }
  expect(await page.evaluate(() => window.PixelForge.mapPng(1))).toEqual([160, 128]);
  const files = await page.evaluate(async () => window.PixelForge.unzip(await window.PixelForge.mapTiled()));
  const tmj = JSON.parse(files[0].text);
  expect(tmj.layers.find(l => l.type === 'objectgroup' && l.name === 'Objects').objects[0].name).toBe('Start');
  expect(tmj.layers[0].data.every(g => g === 1)).toBe(true);
});

test('drawing on the tileset sprite updates the map', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const id = await page.evaluate(() => window.PixelForge.newMap('Live', 6, 4));
  await page.evaluate(() => window.PixelForge.mapSet({ layer: 0, sel: { x: 0, y: 0, w: 1, h: 1 }, terrain: -1 }));
  await page.evaluate(() => window.PixelForge.mapPaint(1, 1));
  const p = await mapPoint(page, 1, 1);
  const before = await mapPixel(page, p.x, p.y);
  const ts = (await page.evaluate(() => window.PixelForge.library())).assets.find(a => a.name === 'Starter tiles').id;
  await page.evaluate(t => window.PixelForge.openAsset(t), ts);
  await expect(page.locator('#mapStudio')).not.toHaveClass(/show/);
  await page.keyboard.press('KeyR');
  await page.evaluate(() => document.getElementById('shapeFillSw').click());
  const a = await cellPoint(page, 0, 0), b = await cellPoint(page, 15, 15);
  await pointer(page, 'pointerdown', a.x, a.y); await pointer(page, 'pointermove', b.x, b.y); await pointer(page, 'pointerup', b.x, b.y);
  await page.evaluate(m => window.PixelForge.openAsset(m), id);
  await expect(page.locator('#mapStudio')).toHaveClass(/show/);
  // Wait for the map to redraw with the new tile colour (WebKit can take a moment), measuring where the cell is now
  await expect.poll(async () => { const q = await mapPoint(page, 1, 1); return (await mapPixel(page, q.x, q.y)).slice(0, 3); }, { timeout: 10000 }).toEqual([255, 90, 60]);
  expect((await mapPixel(page, (await mapPoint(page, 1, 1)).x, (await mapPoint(page, 1, 1)).y))).not.toEqual(before);
});
