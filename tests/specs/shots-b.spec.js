// Screenshots for Stage B: selections, moving, and the scale and rotate dialog.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'B');

test('after: B selection and transform', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  const drag = async (a, b) => { const p = await cellPoint(page, a[0], a[1]), q = await cellPoint(page, b[0], b[1]);
    await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointermove', q.x, q.y); await pointer(page, 'pointerup', q.x, q.y); };
  await page.keyboard.press('KeyH'); await page.evaluate(() => document.getElementById('shapeFillSw').click()); await drag([3, 4], [16, 16]);
  await page.keyboard.press('KeyO'); await drag([18, 14], [28, 26]);
  await page.keyboard.press('KeyW'); const p = await cellPoint(page, 9, 10); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y);
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'magic-wand-desktop.png') });
  await page.keyboard.press('KeyV'); await drag([9, 10], [12, 16]);
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'moving-desktop.png') });
  await page.keyboard.press('ControlOrMeta+t'); await page.fill('#tfAngle', '30'); await page.locator('#tfAngle').dispatchEvent('input');
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'rotate-dialog-desktop.png') });
  await page.locator('#tfOk').click(); await page.keyboard.press('Enter');
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'rotated-desktop.png') });
  await ctx.close();
});
