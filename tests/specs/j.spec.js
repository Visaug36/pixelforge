// Stage J: buildings from a modular kit (in the map studio), stamps into maps, and props with colour variants.
const { test } = require('@playwright/test');
const { openApp, dismissStart, expect } = require('./helpers');

test('a starter building opens in the studio and renders as one picture', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.locator('#bldNewBtn').click();
  await page.locator('#askInput').fill('Bakery'); await page.locator('#askOk').click();
  await page.locator('#askInput').fill('house'); await page.locator('#askOk').click();
  await expect(page.locator('#mapStudio')).toHaveClass(/show/);
  await expect(page.locator('#mapStudio .st-title')).toHaveText('Building');
  const m = await page.evaluate(() => window.PixelForge.map());
  expect(m.layers.map(l => l.name)).toEqual(['Floor', 'Walls', 'Details', 'Roof', 'Collision', 'Objects']);
  expect(m.layers[1].filled).toBeGreaterThan(10);
  const id = (await page.evaluate(() => window.PixelForge.library())).assets.find(a => a.name === 'Bakery').id;
  expect(await page.evaluate(i => window.PixelForge.buildingSize(i), id)).toEqual([128, 112]);
});

test('a building stamps into a map as tiles, and can be placed as an object', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const bid = await page.evaluate(() => window.PixelForge.newBuilding('cottage'));
  await page.evaluate(() => window.PixelForge.newMap('Village', 20, 15));
  await page.evaluate(b => window.PixelForge.stampBuilding(b, 3, 2), bid);
  const m = await page.evaluate(() => window.PixelForge.map());
  expect(m.layers[0].filled).toBe(30);
  await page.keyboard.press('ControlOrMeta+z');
  expect((await page.evaluate(() => window.PixelForge.map())).layers[0].filled).toBe(0);
  const opts = await page.locator('#mapObjAsset option').allTextContents();
  expect(opts.some(t => t.includes('(Building)'))).toBe(true);
});

test('props: starter set, colour swaps, variants', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  expect(await page.evaluate(() => window.PixelForge.starterProps())).toBe(18);
  const a = await page.evaluate(() => window.PixelForge.propPixels('barrel', {}, 32));
  const b = await page.evaluate(() => window.PixelForge.propPixels('barrel', { skin: '#5fc0e0' }, 32));
  expect(a.filled).toBe(b.filled); expect(a.px).not.toEqual(b.px);
  const id = (await page.evaluate(() => window.PixelForge.library())).assets.find(x => x.type === 'prop' && x.name === 'Barrel').id;
  await page.evaluate(i => window.PixelForge.openProp(i), id);
  await expect(page.locator('#propModal')).toHaveClass(/show/);
  await page.locator('#propVariant').click();
  await expect(page.locator('#propName')).toHaveText('Barrel variant');
  expect((await page.evaluate(() => window.PixelForge.library())).assets.filter(x => x.type === 'prop').length).toBe(19);
  await page.locator('#propBake').click();
  await expect.poll(async () => (await page.evaluate(() => window.PixelForge.info())).w).toBe(32);
});
