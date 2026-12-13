// Screenshots for Stage O: command palette, shortcut editor, history panel, recent projects and settings.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'O');

test('after: O polish', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    for (const [x, y] of [[4, 4], [5, 4], [6, 5], [7, 6], [8, 6]]) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }
    await page.evaluate(() => window.PixelForge.newWorld('Kingdom of Ardent', 'fantasy'));
    await page.evaluate(() => window.PixelForge.openAsset(window.PixelForge.library().assets.find(a => a.type === 'sprite' && a.name === 'Sprite 1').id));
    await page.keyboard.press('ControlOrMeta+k'); await page.locator('#cmdInput').fill('new'); await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, `command-palette-${name}.png`) });
    await page.keyboard.press('Escape');
    if (name === 'desktop') {
      await page.locator('#histBtn').click(); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'history-desktop.png') }); await page.locator('#histClose').click();
      await page.keyboard.press('ControlOrMeta+k'); await page.locator('#cmdKeys').click(); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'shortcuts-desktop.png') }); await page.locator('#keysDone').click();
      await page.evaluate(() => window.PixelForge.saveRecentNow()); await page.evaluate(() => window.PixelForge.runAction('file.recent')); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'recent-projects-desktop.png') }); await page.locator('#recentClose').click();
      await page.locator('#settingsBtn').click(); await page.locator('#setSounds').scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'settings-comfort-desktop.png') });
    }
    await ctx.close();
  }
});
