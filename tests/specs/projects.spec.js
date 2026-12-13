// Older projects and autosaves (1.x and Stage A) still open, and are upgraded to the v4 format (chunks, with frames).
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, dismissStart, pixel, info, expect } = require('./helpers');
const V1 = path.resolve(__dirname, '../fixtures/v1-project.json');
const v1json = require('../fixtures/v1-project.json');
const V2 = path.resolve(__dirname, '../fixtures/v2-project.json');

test('a v1 project file opens and saves as v4', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.setInputFiles('#fileInput', V1);
  await expect.poll(async () => (await info(page)).w).toBe(8);
  expect(await pixel(page, 1, 1)).toEqual([255, 0, 77, 255]);
  const out = await page.evaluate(() => window.PixelForge.serialize());
  expect(out.version).toBeGreaterThanOrEqual(4);
  expect(out.chunkSize).toBe(64);
  expect(out.layers[0].cels[0].chunks.length).toBe(1);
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
    buffer: Buffer.from(JSON.stringify(Object.assign({}, v1json, { width: 9000, height: 9000 }))) });
  await expect(page.locator('#toastWrap')).toContainText('larger than');
  expect((await info(page)).w).toBe(before.w);
});

test('a Stage A (v2) project opens, and a v3 project round-trips exactly', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.setInputFiles('#fileInput', V2);
  await expect.poll(async () => (await info(page)).w).toBe(8);
  expect(await pixel(page, 1, 1)).toEqual([255, 0, 77, 255]);
  const v3 = await page.evaluate(() => window.PixelForge.serialize());
  v3.layers[0].name = 'Round trip';
  await page.setInputFiles('#fileInput', { name: 'again.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(v3)) });
  await expect.poll(async () => (await page.evaluate(() => window.PixelForge.serialize())).layers[0].name).toBe('Round trip');
  expect(await page.evaluate(() => window.PixelForge.serialize())).toEqual(v3);
});
