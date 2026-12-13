// Screenshots for Stage C: the timeline, onion skin and the preview window.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'C');
const BALL = ['..XX..', '.XXXX.', 'XXXXXX', 'XXXXXX', '.XXXX.', '..XX..'];

test('after: C animation', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp, phone] of [['desktop', { width: 1440, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    await page.evaluate(() => document.getElementById('timelineBtn').click());
    const ys = [2, 8, 14, 20, 24, 20, 14, 8];
    for (let f = 0; f < ys.length; f++) {
      if (f) await page.evaluate(() => document.getElementById('tlAdd').click());
      for (let y = 0; y < BALL.length; y++) for (let x = 0; x < BALL[y].length; x++) if (BALL[y][x] === 'X') {
        const p = await cellPoint(page, x + 4 + f * 3, y + ys[f]); await pointer(page, 'pointerdown', p.x, p.y, phone ? { pointerType: 'mouse' } : {}); await pointer(page, 'pointerup', p.x, p.y);
      }
    }
    await page.evaluate(() => { window.prompt = () => 'bounce'; window.PixelForge.setFrame(4); document.getElementById('tlOnion').click(); document.getElementById('tlOnionN').value = 2; document.getElementById('tlOnionN').dispatchEvent(new Event('change')); });
    if (!phone) await page.evaluate(() => { document.getElementById('tlTag').click(); document.getElementById('tlPreview').click(); });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `timeline-onion-${name}.png`) });
    await ctx.close();
  }
});
