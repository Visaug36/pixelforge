// Stage I: Character Studio. Templates, parts, colour swaps, views, animations, sheet export and baking to a sprite.
const { test } = require('@playwright/test');
const { openApp, dismissStart, expect } = require('./helpers');

test('a new character from the library shows a template and animates', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.locator('#charNewBtn').click();
  await page.locator('#askInput').fill('Pip'); await page.locator('#askOk').click();
  await expect(page.locator('#charStudio')).toHaveClass(/show/);
  await expect(page.locator('#charName')).toHaveText('Pip');
  const f0 = await page.evaluate(() => window.PixelForge.charFrame('walk', 0, 'right'));
  const f2 = await page.evaluate(() => window.PixelForge.charFrame('walk', 2, 'right'));
  expect(f0.filled).toBeGreaterThan(150);
  expect(f0.px).not.toEqual(f2.px);
  await expect(page.locator('#charDirs canvas')).toHaveCount(2);
});

test('templates, parts, colours and views change the drawing', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => window.PixelForge.newChar('human', 32, 'side'));
  const base = await page.evaluate(() => window.PixelForge.charFrame('idle', 0, 'right'));
  await page.selectOption('#charTpl', 'knight');
  const knight = await page.evaluate(() => window.PixelForge.charFrame('idle', 0, 'right'));
  expect(knight.px).not.toEqual(base.px);
  await page.locator('[data-chtab="chColors"]').click();
  await page.locator('.cc-row', { hasText: 'Clothes 2' }).locator('.cc-sw button').nth(2).click();   // the knight's cape and legs
  const recoloured = await page.evaluate(() => window.PixelForge.charFrame('idle', 0, 'right'));
  expect(recoloured.px).not.toEqual(knight.px);
  await page.selectOption('#charView', 'top4');
  await expect(page.locator('#charDirs canvas')).toHaveCount(4);
  await page.selectOption('#charSize', '48');
  expect((await page.evaluate(() => window.PixelForge.charFrame('idle', 0, 'down'))).size).toBe(48);
  await page.locator('#charRandom').click();
  const d = await page.evaluate(() => window.PixelForge.charData());
  expect(Object.keys(d.parts).length).toBe(9);
});

test('sheet export, baking, the character sheet and saving', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const id = await page.evaluate(() => window.PixelForge.newChar('mage', 32, 'top4'));
  expect(await page.evaluate(() => window.PixelForge.charSheet(1))).toMatchObject({ w: 128, h: 32 * 20 });
  await page.locator('[data-chtab="chSheet"]').click();
  await page.locator('[data-sheet="bio"]').fill('Keeps the lighthouse.'); await page.locator('[data-sheet="bio"]').dispatchEvent('change');
  const sprite = await page.evaluate(() => window.PixelForge.charBake());
  const lib = await page.evaluate(() => window.PixelForge.library());
  expect(lib.assets.find(a => a.id === sprite).name).toBe('Hero sprite');
  await page.evaluate(() => window.PixelForge.charSave());
  const saved = await page.evaluate(() => window.PixelForge.serialize());
  const c = saved.library.assets.find(a => a.id === id);
  expect(c.data.sheet.bio).toBe('Keeps the lighthouse.');
  await page.evaluate(s => window.PixelForge.openAsset(s), sprite);
  await expect(page.locator('#charStudio')).not.toHaveClass(/show/);
  expect((await page.evaluate(() => window.PixelForge.anim())).frames).toBe(4 * (2 + 4 + 4 + 4 + 4));
});
