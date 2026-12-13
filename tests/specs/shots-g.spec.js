// Screenshots for Stage G: the library panel on a desktop and a phone.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'G');

test('after: G library', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    const art = async pts => { for (const [x, y] of pts) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); } };
    await art([[8, 8], [9, 8], [10, 9], [11, 10], [12, 12]]);
    for (const [n, f, t] of [['Oak tree', 'Nature/Trees', 'tree'], ['Pine', 'Nature/Trees', 'tree'], ['Boulder', 'Nature', 'rock'], ['Hero idle', 'Characters', 'hero'], ['Slime', 'Characters', 'enemy']]) {
      await page.evaluate(([n, f, t]) => { const id = window.PixelForge.newSprite(n, 16, 16); window.PixelForge.setAsset(id, { folder: f, tags: [t] }); }, [n, f, t]);
      await art([[4, 4], [5, 5], [6, 6], [7, 5], [8, 4], [6, 9]]);
    }
    await page.evaluate(() => document.getElementById('libBtn').click());
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `library-${name}.png`) });
    await ctx.close();
  }
});
