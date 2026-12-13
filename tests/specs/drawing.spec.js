const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, info, expect } = require('./helpers');

test('pencil draws, undo and redo work from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test runs on desktop projects');
  await openApp(page); await dismissStart(page);
  const p = await cellPoint(page, 3, 3);
  await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y);
  expect((await pixel(page, 3, 3))[3]).toBe(255);
  await page.locator('#board').focus().catch(() => {});
  await page.keyboard.press('ControlOrMeta+z');
  expect((await pixel(page, 3, 3))[3]).toBe(0);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  expect((await pixel(page, 3, 3))[3]).toBe(255);
});

test('tool keys use the physical key, so they work on any keyboard layout', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test runs on desktop projects');
  await openApp(page); await dismissStart(page);
  await page.keyboard.press('KeyG');
  expect((await info(page)).tool).toBe('fill');
  await page.keyboard.press('KeyB');
  expect((await info(page)).tool).toBe('pencil');
});

test('drawing on a hidden layer explains why nothing happens', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('panelsBtn').click()).catch(() => {});
  await page.locator('#layerList .layer .vis').first().click();
  const p = await cellPoint(page, 2, 2);
  await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y);
  await expect(page.locator('#toastWrap')).toContainText('hidden');
});

test('a 900 × 900 board fills quickly', async ({ page, isMobile }) => {
  test.skip(isMobile, 'performance check runs on desktop projects');
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('newBtn').click());
  await page.fill('#nwW', '900'); await page.fill('#nwH', '900');
  await page.locator('#nwCreate').click();
  await expect.poll(async () => (await info(page)).w).toBe(900);
  // make sure the key goes to the page, not to a button inside the closed dialog
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press('KeyG');
  await expect.poll(async () => (await info(page)).tool).toBe('fill');
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const p = await cellPoint(page, 450, 450);
  const t0 = Date.now();
  await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y);
  const ms = Date.now() - t0;
  expect((await pixel(page, 899, 899))[3]).toBe(255);
  console.log(`900×900 flood fill: ${ms} ms`);
  expect(ms).toBeLessThan(3000);
});
