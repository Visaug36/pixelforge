// Takes the "after" screenshots for the current stage's pull request (Chromium only, all three styles, three screen sizes).
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS, cellPoint, pointer } = require('./helpers');

const SIZES = { desktop: { width: 1440, height: 900 }, tablet: { width: 1024, height: 768 }, phone: { width: 390, height: 844 } };
const STAGE = process.env.PF_STAGE || 'A2';
const OUT = path.join(SHOTS, 'after', STAGE);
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

// Stage A2 features: shapes, brushes and textures, guides and perspective, a world map and an infinite canvas.
test('after: A2 features', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: SIZES.desktop, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  const drag = async (a, b) => { const p = await cellPoint(page, a[0], a[1]), q = await cellPoint(page, b[0], b[1]);
    await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointermove', q.x, q.y); await pointer(page, 'pointerup', q.x, q.y); };
  // shapes: a row of outlines and fills
  await page.keyboard.press('KeyU');
  const shapes = ['rect', 'rrect', 'ellipse', 'polygon', 'star', 'heart', 'arrow', 'bubble', 'spiral', 'triangle'];
  for (let i = 0; i < shapes.length; i++) {
    await page.evaluate(id => { document.getElementById('shapePick').click(); document.querySelector(`#shapeMenu button[data-shape="${id}"]`).click(); }, shapes[i]);
    const x = (i % 5) * 6 + 1, y = Math.floor(i / 5) * 8 + 2;
    await drag([x, y], [x + 4, y + 5]);
  }
  await page.keyboard.press('KeyC'); await drag([2, 27], [29, 27]);
  const bend = await cellPoint(page, 15, 19); await pointer(page, 'pointerdown', bend.x, bend.y); await pointer(page, 'pointerup', bend.x, bend.y);
  await page.keyboard.press('KeyU'); await page.evaluate(() => document.getElementById('shapePick').click());
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'shapes-desktop.png') });
  await page.keyboard.press('Escape');
  // textures and patterns on a 64 board
  await page.evaluate(() => { document.getElementById('newBtn').click(); document.getElementById('nwW').value = 64; document.getElementById('nwH').value = 64; document.getElementById('nwCreate').click(); });
  await page.evaluate(() => document.querySelector('#templates .tpl') && 0);
  await page.keyboard.press('KeyB');
  await page.evaluate(() => { const s = document.getElementById('styleSel'); s.value = 'texture'; s.dispatchEvent(new Event('change')); document.querySelector('#brushDots i[data-n="16"]').click(); });
  const tex = ['grass', 'bricks', 'stone', 'wood', 'water', 'clouds'];
  for (let i = 0; i < tex.length; i++) {
    await page.evaluate(t => { const s = document.getElementById('texSel'); s.value = t; s.dispatchEvent(new Event('change')); }, tex[i]);
    const x = (i % 3) * 20 + 10, y = Math.floor(i / 3) * 20 + 12;
    await drag([x - 2, y], [x + 2, y]);
  }
  await page.evaluate(() => { const s = document.getElementById('styleSel'); s.value = 'scatter'; s.dispatchEvent(new Event('change')); document.querySelector('#brushDots i[data-n="6"]').click(); });
  await drag([4, 50], [60, 56]);
  await page.evaluate(() => { const s = document.getElementById('styleSel'); s.value = 'texture'; s.dispatchEvent(new Event('change')); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'brushes-desktop.png') });
  // gradient fill
  await page.keyboard.press('KeyG');
  await page.evaluate(() => { const s = document.getElementById('fillModeSel'); s.value = 'gradient'; s.dispatchEvent(new Event('change')); });
  await drag([0, 62], [63, 62]);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'gradient-desktop.png') });
  // rulers, guides and 2-point perspective
  await page.evaluate(() => { document.getElementById('guidesBtn').click(); document.getElementById('rulersSw').click(); document.querySelector('#perspSeg button[data-persp="two"]').click(); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'guides-menu-desktop.png') });
  await page.evaluate(() => document.getElementById('guidesBtn').click());
  const box = await page.locator('#board').boundingBox();
  const g = await cellPoint(page, 0, 20);
  await page.mouse.move(box.x + 300, box.y + 8); await page.mouse.down(); await page.mouse.move(box.x + 300, g.y, { steps: 5 }); await page.mouse.up();
  await page.keyboard.press('KeyL'); await drag([20, 40], [5, 30]); await drag([20, 40], [40, 30]);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'perspective-desktop.png') });
  // isometric
  await page.evaluate(() => { document.getElementById('guidesBtn').click(); document.querySelector('#perspSeg button[data-persp="iso"]').click(); document.getElementById('guidesBtn').click(); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'isometric-desktop.png') });
  // a 4096 × 4096 world map, filled and zoomed all the way out
  await page.evaluate(() => { document.getElementById('newBtn').click(); });
  await page.evaluate(() => { document.getElementById('nwW').value = 4096; document.getElementById('nwH').value = 4096; document.getElementById('nwW').dispatchEvent(new Event('input')); });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'new-canvas-desktop.png') });
  await page.evaluate(() => document.getElementById('nwCreate').click());
  await page.keyboard.press('KeyG');
  await page.evaluate(() => { const s = document.getElementById('fillModeSel'); s.value = 'texture'; s.dispatchEvent(new Event('change')); const t = document.getElementById('texSel'); t.value = 'water'; t.dispatchEvent(new Event('change')); });
  const mid = await cellPoint(page, 2048, 2048); await pointer(page, 'pointerdown', mid.x, mid.y); await pointer(page, 'pointerup', mid.x, mid.y);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'world-map-4096-desktop.png') });
  // infinite canvas
  await page.evaluate(() => { document.getElementById('newBtn').click(); document.getElementById('nwInf').click(); document.getElementById('nwCreate').click(); });
  await page.keyboard.press('KeyU');
  await drag([-20, -10], [10, 12]); await drag([30, 20], [70, 40]);
  await page.keyboard.press('Digit0');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'infinite-desktop.png') });
  await ctx.close();
});

// Phone: the new tool options wrap neatly and the shape menu fits.
test('after: A2 phone', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  const ctx = await browser.newContext({ viewport: SIZES.phone, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
  await page.locator('#startDraw').click();
  await page.evaluate(() => { document.querySelector('.tool[data-tool="pencil"]').click(); const s = document.getElementById('styleSel'); s.value = 'texture'; s.dispatchEvent(new Event('change')); });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'brush-options-phone.png') });
  await page.evaluate(() => { document.querySelector('.tool[data-tool="shape"]').click(); document.getElementById('shapePick').click(); });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'shapes-phone.png') });
  await ctx.close();
});
