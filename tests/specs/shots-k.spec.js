// Screenshots for Stage K: the voxel studio with the starter figure, in build and pose mode.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'K');

test('after: K voxel studio', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    await page.evaluate(() => window.PixelForge.newVox(32, true));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `voxel-${name}.png`) });
    if (name === 'desktop') { await page.locator('#vxModeBtn').click(); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'voxel-pose-desktop.png') });
      const id = await page.evaluate(() => window.PixelForge.voxSprite()); await page.evaluate(i => window.PixelForge.openAsset(i), id); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'voxel-rendered-sprites-desktop.png') }); }
    await ctx.close();
  }
});
