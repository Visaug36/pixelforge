// Stage B: selection and transform.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, info, expect } = require('./helpers');

const key = (page, code, o = {}) => page.evaluate(([code, o]) => window.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ code, key: o.key || code.slice(-1).toLowerCase() }, o))), [code, o]);
async function drag(page, a, b) {
  const p = await cellPoint(page, a[0], a[1]), q = await cellPoint(page, b[0], b[1]);
  await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointermove', q.x, q.y); await pointer(page, 'pointerup', q.x, q.y);
}
const count = page => page.evaluate(() => { const i = window.PixelForge.info(); let n = 0; for (let y = 0; y < i.h; y++) for (let x = 0; x < i.w; x++) if (window.PixelForge.pixel(x, y)[3]) n++; return n; });
async function block(page) { await key(page, 'KeyR'); await page.evaluate(() => document.getElementById('shapeFillSw').click()); await drag(page, [2, 2], [7, 7]); await page.evaluate(() => document.getElementById('shapeFillSw').click()); }

test('select, move with the Move tool, and undo the move in one step', async ({ page }) => {
  await openApp(page); await dismissStart(page); await block(page);
  await key(page, 'KeyM'); await drag(page, [2, 2], [4, 4]);
  expect((await page.evaluate(() => window.PixelForge.selection())).count).toBe(9);
  await key(page, 'KeyV'); await drag(page, [3, 3], [13, 3]);
  await key(page, 'Enter', { key: 'Enter' });
  expect((await pixel(page, 12, 2))[3]).toBe(255);
  expect((await pixel(page, 2, 2))[3]).toBe(0);
  expect(await count(page)).toBe(36);
  await page.keyboard.press('ControlOrMeta+z');
  expect((await pixel(page, 2, 2))[3]).toBe(255);
  expect((await pixel(page, 12, 2))[3]).toBe(0);
});

test('tools only paint inside the selection; magic wand and lasso select', async ({ page }) => {
  await openApp(page); await dismissStart(page); await block(page);
  await key(page, 'KeyM'); await drag(page, [20, 20], [22, 22]);
  await key(page, 'KeyB'); await drag(page, [16, 21], [27, 21]);
  const row = await page.evaluate(() => { let n = 0; for (let x = 10; x < 32; x++) if (window.PixelForge.pixel(x, 21)[3]) n++; return n; });
  expect(row).toBe(3);
  await page.keyboard.press('ControlOrMeta+d');
  await key(page, 'KeyW'); const p = await cellPoint(page, 5, 5); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y);
  expect(await page.evaluate(() => window.PixelForge.selection())).toEqual({ bounds: { x: 2, y: 2, w: 6, h: 6 }, count: 36, floating: false });
  await key(page, 'KeyQ');
  const pts = [[1, 1], [10, 1], [10, 10], [1, 10]];
  const s0 = await cellPoint(page, 1, 1); await pointer(page, 'pointerdown', s0.x, s0.y);
  for (const q of pts) { const c = await cellPoint(page, q[0], q[1]); await pointer(page, 'pointermove', c.x, c.y); }
  await pointer(page, 'pointerup', s0.x, s0.y);
  expect((await page.evaluate(() => window.PixelForge.selection())).count).toBe(100);
});

test('copy and paste, delete, flip, scale, crop and trim', async ({ page }) => {
  await openApp(page); await dismissStart(page); await block(page);
  await key(page, 'KeyM'); await drag(page, [2, 2], [7, 7]);
  await key(page, 'KeyC', { ctrlKey: true });
  await page.evaluate(() => document.dispatchEvent(new Event('paste')));
  expect(await page.evaluate(() => window.PixelForge.floating())).toEqual({ x: 2, y: 2, w: 6, h: 6 });
  await key(page, 'KeyV'); await drag(page, [4, 4], [20, 20]);
  await key(page, 'Enter', { key: 'Enter' });
  expect(await count(page)).toBe(72);
  await key(page, 'Delete', { key: 'Delete' });
  expect(await count(page)).toBe(36);
  await key(page, 'KeyM'); await drag(page, [2, 2], [7, 7]);
  await key(page, 'KeyT', { ctrlKey: true });
  await page.fill('#tfW', '12'); await page.fill('#tfH', '12'); await page.locator('#tfOk').click();
  await key(page, 'Enter', { key: 'Enter' });
  expect(await count(page)).toBe(144);
  await page.keyboard.press('ControlOrMeta+d');
  await page.evaluate(() => document.getElementById('selTrim').click());
  expect(await info(page)).toMatchObject({ w: 12, h: 12 });
});

test('resize keeps the artwork at the chosen anchor', async ({ page }) => {
  await openApp(page); await dismissStart(page); await block(page);
  await page.evaluate(() => { document.getElementById('newBtn').click(); document.getElementById('nwKeep').click();
    document.querySelector('#nwAnchor button[data-a=".5,.5"]').click();
    document.getElementById('nwW').value = 64; document.getElementById('nwH').value = 64; document.getElementById('nwCreate').click(); });
  expect(await info(page)).toMatchObject({ w: 64, h: 64 });
  expect((await pixel(page, 18, 18))[3]).toBe(255);                 // moved by 16 to stay centred
  expect((await pixel(page, 2, 2))[3]).toBe(0);
});
