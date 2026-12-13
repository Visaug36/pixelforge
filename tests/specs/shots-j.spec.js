// Screenshots for Stage J: the three starter buildings and the prop editor.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'J');

test('after: J buildings and props', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  for (const k of ['house', 'cottage', 'tower']) { await page.evaluate(k => window.PixelForge.newBuilding(k), k); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, `building-${k}-desktop.png`) }); }
  await page.evaluate(() => window.PixelForge.starterProps());
  const id = await page.evaluate(() => window.PixelForge.library().assets.find(a => a.type === 'prop' && a.name === 'Well').id);
  await page.evaluate(i => window.PixelForge.openProp(i), id); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'prop-editor-desktop.png') });
  await page.evaluate(() => { document.getElementById('propClose').click(); document.getElementById('libBtn').click(); });
  await page.locator('.lib-folder', { hasText: 'Props' }).first().click(); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'library-props-desktop.png') });
  await ctx.close();
});
