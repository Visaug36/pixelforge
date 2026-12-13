// Stage D: symmetry, pixel-perfect pencil, shade, spray, blend modes, groups, lock, colour replace, outline, custom brushes.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, expect } = require('./helpers');

const key = (page, code, o = {}) => page.evaluate(([code, o]) => window.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ code, key: o.key || code.slice(-1).toLowerCase() }, o))), [code, o]);
const click = (page, id) => page.evaluate(id => document.getElementById(id).click(), id);
async function dot(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }
async function path(page, pts) {
  const s = await cellPoint(page, ...pts[0]); await pointer(page, 'pointerdown', s.x, s.y);
  for (const q of pts.slice(1)) { const c = await cellPoint(page, ...q); await pointer(page, 'pointermove', c.x, c.y); }
  const e = await cellPoint(page, ...pts[pts.length - 1]); await pointer(page, 'pointerup', e.x, e.y);
}
const count = page => page.evaluate(() => { let n = 0; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (window.PixelForge.pixel(x, y)[3]) n++; return n; });
const comp = (page, x, y) => page.evaluate(([x, y]) => window.PixelForge.composite(x, y), [x, y]);

test('mirror drawing and the pixel-perfect pencil', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await click(page, 'symH'); await click(page, 'symV');
  await dot(page, 2, 3);
  expect(await count(page)).toBe(4);
  for (const [x, y] of [[29, 3], [2, 28], [29, 28]]) expect((await pixel(page, x, y))[3]).toBe(255);
  await page.keyboard.press('ControlOrMeta+z'); await click(page, 'symH'); await click(page, 'symV');
  await click(page, 'ppSw');
  await path(page, [[5, 5], [6, 5], [6, 6], [7, 6], [7, 7], [8, 7]]);
  expect(await count(page)).toBe(4);                                  // the L-corners were taken back
});

test('shade, spray, blend modes, groups and lock', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await dot(page, 10, 10);
  const before = await pixel(page, 10, 10);
  await key(page, 'KeyK'); await dot(page, 10, 10);
  const after = await pixel(page, 10, 10);
  expect(after[1]).toBeGreaterThan(before[1]);                        // lighter
  await key(page, 'KeyY');
  const s = await cellPoint(page, 20, 20); await pointer(page, 'pointerdown', s.x, s.y); await page.waitForTimeout(150); await pointer(page, 'pointerup', s.x, s.y);
  expect(await count(page)).toBeGreaterThan(2);
  await click(page, 'addLayer'); await key(page, 'KeyB'); await dot(page, 10, 10);
  await page.evaluate(() => { const b = document.getElementById('layerBlend'); b.value = 'multiply'; b.dispatchEvent(new Event('change')); });
  const m = await comp(page, 10, 10);
  expect(m[1]).toBeLessThan(after[1]);                                // multiply darkens
  await click(page, 'groupLayer');
  await page.evaluate(() => document.querySelector('.grp-tag').click());
  expect((await comp(page, 10, 10))[3]).toBe(0);                      // hiding the group hides both layers
  await page.keyboard.press('ControlOrMeta+z');
  await click(page, 'lockLayer'); await dot(page, 1, 30);
  expect((await pixel(page, 1, 30))[3]).toBe(0);
  const saved = await page.evaluate(() => window.PixelForge.serialize());
  expect(saved.layers[1]).toMatchObject({ blend: 'multiply', locked: true });
  expect(Object.keys(saved.groups).length).toBe(1);
});

test('replace a colour, add an outline and make a brush from a selection', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await dot(page, 10, 10);
  await click(page, 'fxBtn');
  const c = await pixel(page, 10, 10);
  await page.evaluate(c => { document.getElementById('fxFrom').value = '#' + c.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); document.getElementById('fxTo').value = '#00ff00'; document.getElementById('fxReplace').click(); }, c);
  expect(await pixel(page, 10, 10)).toEqual([0, 255, 0, 255]);
  await click(page, 'fxBtn'); await click(page, 'fxOutline');
  expect(await count(page)).toBe(5);
  await key(page, 'KeyM'); await path(page, [[8, 8], [12, 12]]);    // a box with room around the plus
  await click(page, 'cbMake');
  await dot(page, 25, 25);
  expect(await count(page)).toBe(10);                                 // the 5-pixel plus stamped again
});

test('a reference picture shows but never exports', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAE0lEQVR4nGP4z8DwHwwZGP6DAQBJyAn3FGMynQAAAABJRU5ErkJggg==', 'base64');
  await page.setInputFiles('#refInput', { name: 'ref.png', mimeType: 'image/png', buffer: png });
  await expect.poll(async () => !!(await page.evaluate(() => window.PixelForge.serialize())).reference).toBe(true);
  expect(await count(page)).toBe(0);
  expect((await comp(page, 0, 0))[3]).toBe(0);
});
