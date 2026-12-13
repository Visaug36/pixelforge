// Screenshots for Stage I: the Character Studio with a few templates.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'I');

test('after: I character studio', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    for (const t of ['robot', 'cat', 'mage', 'knight']) await page.evaluate(t => window.PixelForge.newChar(t, 32, 'top4'), t);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `character-${name}.png`) });
    if (name === 'desktop') { await page.locator('[data-chtab="chColors"]').click(); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'character-colours-desktop.png') });
      await page.evaluate(() => document.getElementById('libBtn').click()); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, 'library-with-characters-desktop.png') }); }
    await ctx.close();
  }
});
