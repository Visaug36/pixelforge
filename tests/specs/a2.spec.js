// Stage A2: huge and infinite canvases, shapes, brushes, fills, rulers, guides and perspective.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, info, expect } = require('./helpers');

async function newBoard(page, w, h, infinite) {
  await page.evaluate(([w, h, inf]) => {
    document.getElementById('newBtn').click();
    document.getElementById('nwW').value = w; document.getElementById('nwH').value = h;
    const sw = document.getElementById('nwInf'); if (sw.classList.contains('on') !== !!inf) sw.click();
    document.getElementById('nwCreate').click();
  }, [w, h, infinite]);
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
}
async function tap(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }
async function drag(page, a, b) {
  const p = await cellPoint(page, a[0], a[1]), q = await cellPoint(page, b[0], b[1]);
  await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointermove', q.x, q.y); await pointer(page, 'pointerup', q.x, q.y);
}
async function count(page, w, h) {
  return page.evaluate(([w, h]) => { let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (window.PixelForge.pixel(x, y)[3]) n++; return n; }, [w, h]);
}
const select = (page, id, value) => page.evaluate(([id, v]) => { const s = document.getElementById(id); s.value = v; s.dispatchEvent(new Event('change')); }, [id, value]);
const key = (page, k) => page.evaluate(k => window.dispatchEvent(new KeyboardEvent('keydown', { code: k, key: k.slice(-1).toLowerCase() })), k);

test('a 4096 × 4096 board fills and undoes quickly, and only stores what is drawn', async ({ page, isMobile }) => {
  test.skip(isMobile, 'performance check runs on desktop projects');
  await openApp(page); await dismissStart(page);
  await newBoard(page, 4096, 4096);
  await expect.poll(async () => (await info(page)).w).toBe(4096);
  await tap(page, 10, 10);
  expect((await info(page)).chunks).toBe(1);                      // one 64×64 chunk for one pixel
  await key(page, 'KeyG');
  const t0 = Date.now(); await tap(page, 2000, 2000); const ms = Date.now() - t0;
  console.log(`4096×4096 flood fill: ${ms} ms`);
  expect((await pixel(page, 4095, 4095))[3]).toBe(255);
  expect(ms).toBeLessThan(8000);
  const t1 = Date.now(); await page.keyboard.press('ControlOrMeta+z'); const ums = Date.now() - t1;
  console.log(`4096×4096 undo: ${ums} ms`);
  expect((await pixel(page, 4095, 4095))[3]).toBe(0);
  expect(ums).toBeLessThan(2000);
});

test('an infinite canvas draws anywhere, including left of and above the start', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await newBoard(page, 32, 32, true);
  await expect.poll(async () => (await info(page)).infinite).toBe(true);
  await tap(page, -5, -7); await tap(page, 70, 3);
  expect((await pixel(page, -5, -7))[3]).toBe(255);
  expect((await pixel(page, 70, 3))[3]).toBe(255);
  const s = await page.evaluate(() => window.PixelForge.serialize());
  expect(s.infinite).toBe(true);
  expect(s.layers[0].cels[0].chunks.length).toBe(2);
});

test('every shape draws, with outline thickness and fill', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await newBoard(page, 64, 64);
  for (const k of ['KeyR', 'KeyO', 'KeyT', 'KeyD', 'KeyP', 'KeyS', 'KeyH', 'KeyA']) {
    await key(page, k); await drag(page, [10, 10], [40, 30]);
    expect(await count(page, 64, 64), k).toBeGreaterThan(20);
    await page.keyboard.press('ControlOrMeta+z');
  }
  for (const id of ['rrect', 'bubble', 'spiral']) {
    await page.evaluate(id => document.querySelector(`#shapeMenu button[data-shape="${id}"]`).click(), id);
    await drag(page, [5, 5], [50, 40]);
    expect(await count(page, 64, 64), id).toBeGreaterThan(40);
    await page.keyboard.press('ControlOrMeta+z');
  }
  await key(page, 'KeyR');
  await page.evaluate(() => document.querySelector('#thickDots i[data-n="3"]').click());
  await drag(page, [10, 10], [29, 29]);
  expect(await count(page, 64, 64)).toBe(20 * 20 - 14 * 14);       // a 3-pixel frame
  await page.keyboard.press('ControlOrMeta+z');
  await page.evaluate(() => document.getElementById('shapeFillSw').click());
  await drag(page, [10, 10], [19, 19]);
  expect(await count(page, 64, 64)).toBe(100);
});

test('a curve is dragged, then bent', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await newBoard(page, 64, 64);
  await key(page, 'KeyC');
  await drag(page, [5, 50], [55, 50]);
  expect(await count(page, 64, 64)).toBe(0);                        // nothing yet: waiting for the bend
  await tap(page, 30, 10);
  expect(await count(page, 64, 64)).toBeGreaterThan(55);
  expect((await pixel(page, 30, 50))[3]).toBe(0);                    // the middle moved up
  expect((await info(page)).undo).toBe(1);
});

test('brush tips, textures, patterns, dither and gradients', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await newBoard(page, 64, 64);
  await key(page, 'KeyB');
  await page.evaluate(() => { document.querySelector('#tipSeg button[data-tipshape="round"]').click(); document.querySelector('#brushDots i[data-n="8"]').click(); });
  await tap(page, 30, 30);
  expect(await count(page, 64, 64)).toBe(52);                        // a round 8-pixel tip
  await page.keyboard.press('ControlOrMeta+z');
  await select(page, 'styleSel', 'texture');
  await page.evaluate(() => { document.querySelector('#tipSeg button[data-tipshape="square"]').click(); document.querySelector('#brushDots i[data-n="16"]').click(); });
  await tap(page, 32, 32);
  const shades = await page.evaluate(() => { const s = new Set(); for (let y = 24; y < 40; y++) for (let x = 24; x < 40; x++) s.add(window.PixelForge.pixel(x, y).join()); return s.size; });
  expect(shades).toBeGreaterThanOrEqual(3);                           // texture uses darker and lighter shades
  await page.keyboard.press('ControlOrMeta+z');
  await key(page, 'KeyG');
  await select(page, 'fillModeSel', 'pattern');
  await tap(page, 5, 5);
  expect(await count(page, 64, 64)).toBe(2048);                       // checker fills every other cell
  await page.keyboard.press('ControlOrMeta+z');
  await select(page, 'fillModeSel', 'gradient');
  await drag(page, [0, 0], [63, 0]);
  const g = await page.evaluate(() => { const s = new Set(); for (let x = 0; x < 64; x++) s.add(window.PixelForge.pixel(x, 5).join()); return s.size; });
  expect(await count(page, 64, 64)).toBe(4096);
  expect(g).toBe(5);                                                  // five dithered steps
});

test('rulers make guides, things snap to them, and isometric lines lock to 2:1', async ({ page, isMobile }) => {
  test.skip(isMobile, 'ruler dragging is checked with a mouse');
  await openApp(page); await dismissStart(page);
  await newBoard(page, 256, 256);
  await page.evaluate(() => { document.getElementById('guidesBtn').click(); document.getElementById('rulersSw').click(); document.getElementById('guidesBtn').click(); });
  const box = await page.locator('#board').boundingBox();
  const half = await page.evaluate(() => window.PixelForge.view().scale / window.PixelForge.view().dpr / 2);
  const target = await cellPoint(page, 0, 100);
  await page.mouse.move(box.x + 300, box.y + 6); await page.mouse.down();
  await page.mouse.move(box.x + 300, target.y - half, { steps: 4 });
  await page.mouse.up();
  const s = await page.evaluate(() => window.PixelForge.serialize());
  expect(s.guides.y).toEqual([100]);
  // zoomed out like this, a dot a couple of cells above the guide snaps onto it
  await key(page, 'KeyB');
  await tap(page, 40, 98);
  expect((await pixel(page, 40, 99))[3]).toBe(255);
  expect((await pixel(page, 40, 98))[3]).toBe(0);
  // isometric: a nearly 2:1 line becomes exactly 2:1
  await page.evaluate(() => { document.getElementById('guidesBtn').click(); document.querySelector('#perspSeg button[data-persp="iso"]').click(); document.getElementById('guidesBtn').click(); });
  await key(page, 'KeyL');
  await drag(page, [2, 140], [22, 149]);
  expect((await pixel(page, 22, 150))[3]).toBe(255);
});
