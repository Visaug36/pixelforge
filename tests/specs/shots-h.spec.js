// Screenshots for Stage H: a little scene in the Map Studio, the isometric view, and a phone.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'H');

async function scene(page) {
  await page.evaluate(() => {
    const P = window.PixelForge; P.newMap('Meadow', 24, 16);
    P.mapSet({ layer: 0, terrain: -1, tool: 'fill', sel: { x: 0, y: 0, w: 1, h: 1 } });
    for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) { P.mapSet({ sel: { x: (x * 7 + y * 3) % 5 === 0 ? 1 : (x * 5 + y) % 11 === 0 ? 3 : 0, y: 0, w: 1, h: 1 } }); P.mapPaint(x, y); }
    P.mapSet({ layer: 1, terrain: 0 }); for (let y = 3; y < 9; y++) for (let x = 13; x < 20; x++) if (!(y === 3 && x > 17)) P.mapPaint(x, y);
    P.mapSet({ terrain: 1 }); for (let x = 0; x < 13; x++) P.mapPaint(x, 10); for (let y = 10; y < 16; y++) P.mapPaint(6, y);
    P.mapSet({ terrain: -1, layer: 2 }); for (const [x, y, k] of [[2, 2, 0], [4, 3, 1], [9, 2, 0], [21, 12, 1], [17, 12, 0], [1, 6, 1]]) { P.mapSet({ sel: { x: k, y: 3, w: 1, h: 2 } }); P.mapPaint(x, y); }
    P.mapSet({ layer: 1 }); for (const [x, y, t] of [[8, 7, 2], [11, 13, 3], [15, 11, 4], [3, 8, 4]]) { P.mapSet({ sel: { x: t, y: 4, w: 1, h: 1 } }); P.mapPaint(x, y); }
    P.mapSet({ sel: { x: 6, y: 1, w: 1, h: 1 } }); for (const [x, y] of [[10, 6], [3, 13], [20, 2]]) P.mapPaint(x, y);
    P.mapSet({ sel: { x: 5, y: 3, w: 1, h: 1 } }); P.mapPaint(12, 9);
  });
  await page.waitForTimeout(400);
}
test('after: H map studio', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    await scene(page);
    await page.screenshot({ path: path.join(OUT, `map-top-${name}.png`) });
    if (name === 'desktop') { await page.selectOption('#mapView', 'iso'); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'map-iso-desktop.png') }); }
    await ctx.close();
  }
});
