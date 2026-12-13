// Screenshots for Stage F: the export dialog and tile mode.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'F');

test('after: F export and tile mode', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  await page.evaluate(() => document.getElementById('tileModeSw').click());
  for (const [a, b] of [[[0, 10], [31, 10]], [[0, 20], [31, 24]], [[10, 0], [12, 31]]]) {
    const s = await cellPoint(page, ...a), e = await cellPoint(page, ...b);
    await page.keyboard.press('KeyL'); await pointer(page, 'pointerdown', s.x, s.y); await pointer(page, 'pointermove', e.x, e.y); await pointer(page, 'pointerup', e.x, e.y);
  }
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'tile-mode-desktop.png') });
  await page.evaluate(() => document.getElementById('moreExportBtn').click());
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'export-dialog-desktop.png') });
  await ctx.close();
});
