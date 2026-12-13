// Old PixelForge 1.x projects and autosaves still open, and are upgraded to the v2 format.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, dismissStart, pixel, info, expect } = require('./helpers');
const V1 = path.resolve(__dirname, '../fixtures/v1-project.json');
const v1json = require('../fixtures/v1-project.json');

test('a v1 project file opens and saves as v2', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.setInputFiles('#fileInput', V1);
  await expect.poll(async () => (await info(page)).w).toBe(8);
  expect(await pixel(page, 1, 1)).toEqual([255, 0, 77, 255]);
  const out = await page.evaluate(() => window.PixelForge.serialize());
  expect(out.version).toBe(2);
  expect(out.layers.map(l => l.name)).toEqual(['Old sketch', 'Hidden notes']);
  expect(out.layers[1].visible).toBe(false);
});

test('a v1 autosave opens on start', async ({ page }) => {
  const script = `try { localStorage.setItem('pixelforge:autosave', ${JSON.stringify(JSON.stringify(v1json))}); } catch (e) {}`;
  await openApp(page, { init: script });
  const hasStorage = await page.evaluate(() => { try { return !!localStorage.getItem('pixelforge:autosave'); } catch (e) { return false; } });
  test.skip(!hasStorage, 'this engine has no localStorage on file://');
  expect((await info(page)).w).toBe(8);
  expect(await pixel(page, 2, 1)).toEqual([255, 0, 77, 255]);
});

test('a broken or too-large file is refused without breaking the canvas', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const before = await info(page);
  await page.setInputFiles('#fileInput', { name: 'huge.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(Object.assign({}, v1json, { width: 5000, height: 5000 }))) });
  await expect(page.locator('#toastWrap')).toContainText('larger than');
  expect((await info(page)).w).toBe(before.w);
});
