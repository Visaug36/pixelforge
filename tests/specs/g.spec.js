// Stage G: one project, many assets; the library panel; packs; changes reach the assets that use them.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, info, expect, reopen } = require('./helpers');

async function dot(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }
const lib = page => page.evaluate(() => window.PixelForge.library());

test('sprites live side by side in one project and survive save and open', async ({ page, browser }) => {
  await openApp(page); await dismissStart(page);
  await dot(page, 3, 3);
  const first = (await lib(page)).activeId;
  const tree = await page.evaluate(() => window.PixelForge.newSprite('Tree', 16, 16));
  expect((await info(page)).w).toBe(16);
  await dot(page, 1, 1);
  await page.evaluate(id => window.PixelForge.openAsset(id), first);
  expect((await info(page)).w).toBe(32);
  expect((await pixel(page, 3, 3))[3]).toBe(255);
  expect(await page.evaluate(id => window.PixelForge.spritePixel(id, 1, 1), tree)).toEqual([255, 90, 60, 255]);
  const saved = await page.evaluate(() => JSON.stringify(window.PixelForge.serialize()));
  // Open the saved file in a brand-new browser session (nothing carried over), like opening it on another day
  const { defaultBrowserType, trace, ...ctxOpts } = test.info().project.use;
  const fresh = await browser.newContext(ctxOpts); page = await fresh.newPage(); await openApp(page); await dismissStart(page);
  await page.evaluate(t => window.PixelForge.openBytes('p.json', Array.from(new TextEncoder().encode(t)), 'application/json'), saved);
  await expect.poll(async () => (await lib(page)).assets.length).toBe(2);
  expect((await lib(page)).assets.map(a => a.name)).toEqual(['Sprite 1', 'Tree']);
  expect(await page.evaluate(id => window.PixelForge.spritePixel(id, 1, 1), tree)).toEqual([255, 90, 60, 255]);
  await fresh.close();
});

test('the library panel searches, renames, files into folders and tags', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => { window.PixelForge.newSprite('Oak tree', 16, 16); window.PixelForge.newSprite('Rock', 16, 16); });
  await page.evaluate(() => document.getElementById('libBtn').click());
  await expect(page.locator('#libPanel')).toHaveClass(/show/);
  await expect(page.locator('.lib-card')).toHaveCount(3);
  await page.locator('#libSearch').fill('tree');
  await expect(page.locator('.lib-card')).toHaveCount(1);
  await page.locator('#libSearch').fill('');
  const card = page.locator('.lib-card', { hasText: 'Rock' });
  await card.locator('.lc-more').click();
  await page.locator('#libMenu button', { hasText: 'Rename' }).click();
  await page.locator('#askInput').fill('Boulder'); await page.locator('#askOk').click();
  await page.locator('.lib-card', { hasText: 'Boulder' }).locator('.lc-more').click();
  await page.locator('#libMenu button', { hasText: 'Move to folder' }).click();
  await page.locator('#askInput').fill('Nature/Stones'); await page.locator('#askOk').click();
  await page.locator('.lib-card', { hasText: 'Boulder' }).locator('.lc-more').click();
  await page.locator('#libMenu button', { hasText: 'Tags' }).click();
  await page.locator('#askInput').fill('rock, grey'); await page.locator('#askOk').click();
  const a = (await lib(page)).assets.find(x => x.name === 'Boulder');
  expect(a).toMatchObject({ folder: 'Nature/Stones', tags: ['rock', 'grey'] });
  await page.locator('.lib-folder', { hasText: 'Stones' }).click();
  await expect(page.locator('.lib-card')).toHaveCount(1);
  await page.locator('.lib-card', { hasText: 'Boulder' }).click();
  await expect(page.locator('#libPanel')).not.toHaveClass(/show/);
  expect((await lib(page)).activeId).toBe(a.id);
});

test('asset packs go out and come back in, and pictures can be added without leaving the drawing', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await dot(page, 2, 2);
  const id = (await lib(page)).activeId;
  const pack = await page.evaluate(i => JSON.stringify(window.PixelForge.packOf([i])), id);
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.setInputFiles('#libInput', { name: 'mine.pfpack.json', mimeType: 'application/json', buffer: Buffer.from(pack) });
  await expect.poll(async () => (await lib(page)).assets.length).toBe(2);
  const copy = (await lib(page)).assets[1];
  expect(await page.evaluate(i => window.PixelForge.spritePixel(i, 2, 2), copy.id)).toEqual([255, 90, 60, 255]);
  expect((await lib(page)).activeId).toBe(id);
  const sheet = await page.evaluate(() => window.PixelForge.exportBytes('sheet', { layout: 'row' }));
  await page.setInputFiles('#libInput', { name: 'walk.png', mimeType: 'image/png', buffer: Buffer.from(sheet.png) });
  await expect.poll(async () => (await lib(page)).assets.length).toBe(3);
  expect((await lib(page)).activeId).toBe(id);
});
