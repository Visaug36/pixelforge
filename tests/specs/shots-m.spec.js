// Screenshots for Stage M: the worlds dashboard, a world's overview, search, and the new-world dialog.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'M');

test('after: M worlds dashboard', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    const ids = await page.evaluate(() => { const P = window.PixelForge; const a = P.newWorld('Kingdom of Ardent', 'fantasy'); P.newWorld('Station Kestrel', 'scifi'); P.newWorld('Pip’s Adventure', 'platformer'); return { a }; });
    await page.evaluate(() => window.PixelForge.openWorlds(null)); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `worlds-${name}.png`) });
    await page.evaluate(id => window.PixelForge.openWorlds(id), ids.a); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `world-overview-${name}.png`) });
    if (name === 'desktop') {
      await page.screenshot({ path: path.join(OUT, 'world-overview-full-desktop.png'), fullPage: false });
      await page.locator('#wdSearch').fill('bell'); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, 'search-desktop.png') });
      await page.locator('#wdSearch').fill(''); await page.locator('#wdNew').click(); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'new-world-desktop.png') });
    }
    await ctx.close();
  }
});
