// Screenshots for Stage D: symmetry, blend modes and groups, the colour and outline dialog, the tile grid.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'D');

test('after: D pro tools', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  const p = async (pts) => { const s = await cellPoint(page, ...pts[0]); await pointer(page, 'pointerdown', s.x, s.y);
    for (const q of pts.slice(1)) { const c = await cellPoint(page, ...q); await pointer(page, 'pointermove', c.x, c.y); }
    await pointer(page, 'pointerup', s.x, s.y); };
  await page.evaluate(() => { document.getElementById('symH').click(); document.getElementById('symV').click(); document.getElementById('ppSw').click(); });
  await p([[3, 3], [6, 4], [9, 7], [12, 12], [14, 15], [15, 15]]); await p([[8, 2], [12, 3], [15, 6]]);
  await page.evaluate(() => { document.getElementById('guidesBtn').click(); document.getElementById('tileGrid').value = 8; document.getElementById('tileGrid').dispatchEvent(new Event('change')); document.getElementById('guidesBtn').click(); });
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'symmetry-tilegrid-desktop.png') });
  await page.evaluate(() => { document.getElementById('addLayer').click(); document.querySelector('.tool[data-tool="pencil"]').click(); });
  await page.keyboard.press('KeyR'); await page.evaluate(() => document.getElementById('shapeFillSw').click());
  await p([[6, 6], [25, 25]]);
  await page.evaluate(() => { const b = document.getElementById('layerBlend'); b.value = 'multiply'; b.dispatchEvent(new Event('change')); document.getElementById('groupLayer').click(); });
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'blend-group-desktop.png') });
  await page.evaluate(() => document.getElementById('fxBtn').click());
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'colour-outline-desktop.png') });
  await ctx.close();
});
