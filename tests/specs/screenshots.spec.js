// Takes the "after" screenshots for the Stage A pull request (Chromium only, all three styles, three screen sizes).
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');

const SIZES = { desktop: { width: 1440, height: 900 }, tablet: { width: 1024, height: 768 }, phone: { width: 390, height: 844 } };
const OUT = path.join(SHOTS, 'after', 'A');
const HEART = ['..XX.XX..', '.XXXXXXX.', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'];

async function drawSample(page) {
  for (let y = 0; y < HEART.length; y++) for (let x = 0; x < HEART[y].length; x++) if (HEART[y][x] === 'X') {
    const p = await cellPoint(page, x + 11, y + 12);
    await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y);
  }
}

for (const theme of ['ember', 'paper', 'arcade']) {
  for (const [size, vp] of Object.entries(SIZES)) {
    test(`after: ${theme} ${size}`, async ({ browser }) => {
      test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: size !== 'desktop', isMobile: size === 'phone' });
      const page = await ctx.newPage();
      await openApp(page, { init: `try{ localStorage.setItem('pixelforge:settings', JSON.stringify({theme:'${theme}'})); localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
      await page.screenshot({ path: path.join(OUT, `${theme}-${size}-start.png`) });
      await page.locator('#startDraw').click();
      await drawSample(page);
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(OUT, `${theme}-${size}-drawing.png`) });
      if (size !== 'desktop') {
        await page.locator('#panelsBtn').click(); await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(OUT, `${theme}-${size}-panel.png`) });
        await page.locator('#panelsBtn').click({ force: true }).catch(() => {});
      }
      if (theme === 'ember') {
        await page.evaluate(() => document.getElementById('settingsBtn').click()); await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(OUT, `settings-${size}.png`) });
        await page.keyboard.press('Escape');
        await page.evaluate(() => document.getElementById('helpBtn').click()); await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(OUT, `shortcuts-${size}.png`) });
        await page.keyboard.press('Escape');
        await page.evaluate(() => { localStorage.removeItem('pixelforge:tourDone'); });
        await page.evaluate(() => document.getElementById('helpTour') && document.getElementById('helpTour').click());
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(OUT, `tour-${size}.png`) });
      }
      await ctx.close();
    });
  }
}
