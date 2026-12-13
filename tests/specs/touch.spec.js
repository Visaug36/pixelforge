// Touch and pen gestures, driven with synthetic pointer events so they run in every engine.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, info, expect } = require('./helpers');
const T = (id, extra = {}) => Object.assign({ pointerType: 'touch', pointerId: id, isPrimary: id === 1 }, extra);
const litCount = page => page.evaluate(() => { const i = window.PixelForge.info(); let n = 0;
  for (let y = 0; y < i.h; y++) for (let x = 0; x < i.w; x++) if (window.PixelForge.pixel(x, y)[3]) n++; return n; });

test.beforeEach(async ({ page }) => { await openApp(page); await dismissStart(page); });

test('one finger draws', async ({ page }) => {
  const a = await cellPoint(page, 2, 5), b = await cellPoint(page, 8, 5);
  await pointer(page, 'pointerdown', a.x, a.y, T(1));
  await pointer(page, 'pointermove', b.x, b.y, T(1));
  await pointer(page, 'pointerup', b.x, b.y, T(1));
  expect((await pixel(page, 5, 5))[3]).toBe(255);
});

test('two-finger tap undoes and three-finger tap redoes', async ({ page }) => {
  const a = await cellPoint(page, 4, 4);
  await pointer(page, 'pointerdown', a.x, a.y); await pointer(page, 'pointerup', a.x, a.y);   // mouse dot
  expect(await litCount(page)).toBe(1);
  await pointer(page, 'pointerdown', 100, 300, T(11)); await pointer(page, 'pointerdown', 160, 300, T(12));
  await pointer(page, 'pointerup', 100, 300, T(11)); await pointer(page, 'pointerup', 160, 300, T(12));
  expect(await litCount(page)).toBe(0);                     // the first finger's stray dot was taken back too
  for (const id of [21, 22, 23]) await pointer(page, 'pointerdown', 100 + id, 300, T(id));
  for (const id of [21, 22, 23]) await pointer(page, 'pointerup', 100 + id, 300, T(id));
  expect(await litCount(page)).toBe(1);
});

test('pinch zooms without leaving a stray dot', async ({ page }) => {
  const z0 = (await info(page)).zoom;
  await pointer(page, 'pointerdown', 150, 300, T(31)); await pointer(page, 'pointerdown', 250, 300, T(32));
  await pointer(page, 'pointermove', 300, 300, T(32));
  await pointer(page, 'pointerup', 150, 300, T(31)); await pointer(page, 'pointerup', 300, 300, T(32));
  expect((await info(page)).zoom).toBeGreaterThan(z0 * 1.2);
  expect(await litCount(page)).toBe(0);
});

test('palm rejection: touches are ignored while a pen is in use', async ({ page }) => {
  await pointer(page, 'pointermove', 50, 50, { pointerType: 'pen', pointerId: 40, buttons: 0 });
  const a = await cellPoint(page, 6, 6);
  await pointer(page, 'pointerdown', a.x, a.y, T(41)); await pointer(page, 'pointerup', a.x, a.y, T(41));
  expect(await litCount(page)).toBe(0);
  await pointer(page, 'pointerdown', a.x, a.y, { pointerType: 'pen', pointerId: 40 }); await pointer(page, 'pointerup', a.x, a.y, { pointerType: 'pen', pointerId: 40 });
  expect(await litCount(page)).toBe(1);
});

test('long-press picks a colour', async ({ page }) => {
  const a = await cellPoint(page, 3, 3);
  await pointer(page, 'pointerdown', a.x, a.y); await pointer(page, 'pointerup', a.x, a.y);       // paint the current colour
  await page.evaluate(() => { const i = document.getElementById('hexIn'); i.value = '#00FF00'; i.dispatchEvent(new Event('change')); });
  await pointer(page, 'pointerdown', a.x, a.y, T(51));
  await page.waitForTimeout(700);
  await pointer(page, 'pointerup', a.x, a.y, T(51));
  await expect(page.locator('#hexIn')).not.toHaveValue('#00FF00');
});
