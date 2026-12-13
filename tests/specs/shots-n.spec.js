// Screenshots for Stage N: the export buttons, and the offline wiki a world exports to.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'N');

test('after: N exports', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  const wid = await page.evaluate(() => window.PixelForge.newWorld('Kingdom of Ardent', 'fantasy'));
  await page.evaluate(id => window.PixelForge.openWorlds(id), wid); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'world-export-buttons-desktop.png') });
  const hero = await page.evaluate(() => window.PixelForge.library().assets.find(a => a.name === 'Sir Bram' && a.type === 'lore').id);
  await page.evaluate(id => window.PixelForge.openLore(id), hero); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'lore-export-desktop.png') });
  const wiki = await page.evaluate(id => window.PixelForge.exportCapture('world', id, 'wiki', 'text'), wid);
  const w2 = await ctx.newPage(); await w2.setContent(wiki.text); await w2.waitForTimeout(300);
  await w2.screenshot({ path: path.join(OUT, 'wiki-home-desktop.png') });
  await w2.locator('aside nav a', { hasText: 'Brightwater Vale' }).click(); await w2.waitForTimeout(200); await w2.screenshot({ path: path.join(OUT, 'wiki-map-pins-desktop.png') });
  await w2.locator('aside nav a', { hasText: 'Sir Bram' }).first().click(); await w2.waitForTimeout(200); await w2.screenshot({ path: path.join(OUT, 'wiki-entry-desktop.png') });
  await ctx.close();
});
