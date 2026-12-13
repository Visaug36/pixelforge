// Screenshots for Stage E: the palettes dialog and a preset in use.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'E');

test('after: E palettes', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    await page.evaluate(() => { document.getElementById('palBtn').click(); document.querySelector('[data-preset="endesga32"]').click(); });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, `palettes-${name}.png`) });
    await ctx.close();
  }
});
