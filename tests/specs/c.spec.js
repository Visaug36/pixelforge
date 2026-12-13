// Stage C: animation frames, linked cels, tags, playback, onion skin and the v4 format.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, expect } = require('./helpers');

const anim = page => page.evaluate(() => window.PixelForge.anim());
async function dot(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }
const click = (page, id) => page.evaluate(id => document.getElementById(id).click(), id);

test('frames, duplicate, linked cels and undo across frames', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await click(page, 'timelineBtn');
  await dot(page, 1, 1); await click(page, 'tlAdd'); await dot(page, 2, 2); await click(page, 'tlDup'); await dot(page, 3, 3);
  expect((await anim(page)).frames).toBe(3);
  expect((await pixel(page, 2, 2))[3]).toBe(255); expect((await pixel(page, 1, 1))[3]).toBe(0);
  await page.evaluate(() => window.PixelForge.setFrame(1));
  await click(page, 'tlLink');
  expect((await anim(page)).linked[0]).toEqual([false, true, false]);
  await dot(page, 5, 5);
  await page.evaluate(() => window.PixelForge.setFrame(0));
  expect((await pixel(page, 5, 5))[3]).toBe(255);                    // drawn once, shows in both linked frames
  await page.keyboard.press('ControlOrMeta+z');
  expect((await anim(page)).frame).toBe(1);                           // undo jumps to the frame it changes
  expect((await pixel(page, 5, 5))[3]).toBe(0);
});

test('an animation saves as v4 and opens again exactly', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await click(page, 'timelineBtn');
  await dot(page, 1, 1); await click(page, 'tlAdd'); await dot(page, 2, 2); await click(page, 'tlAdd'); await page.evaluate(() => window.PixelForge.setFrame(2));
  await click(page, 'tlLink');
  await page.evaluate(() => { window.prompt = () => 'walk'; document.getElementById('tlTag').click(); });
  const s = await page.evaluate(() => window.PixelForge.serialize());
  expect(s.version).toBeGreaterThanOrEqual(4);
  expect(s.frames.length).toBe(3);
  expect(s.layers[0].cels[2]).toEqual({ link: 1 });
  expect(s.tags[0].name).toBe('walk');
  s.layers[0].name = 'Reloaded';
  await page.setInputFiles('#fileInput', { name: 'anim.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(s)) });
  await expect.poll(async () => (await page.evaluate(() => window.PixelForge.serialize())).layers[0].name).toBe('Reloaded');
  expect(await page.evaluate(() => window.PixelForge.serialize())).toEqual(s);
});

test('play, pause, ping-pong and a 64 × 64 animation with 60 frames stays quick', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => { document.getElementById('newBtn').click(); document.getElementById('nwW').value = 64; document.getElementById('nwH').value = 64; document.getElementById('nwCreate').click(); });
  await click(page, 'timelineBtn');
  for (let i = 0; i < 60; i++) { await dot(page, i, i); await click(page, 'tlAdd'); }
  expect((await anim(page)).frames).toBe(61);
  const ms = await page.evaluate(() => { const t = performance.now(); for (let i = 0; i < 61; i++) window.PixelForge.setFrame(i); return performance.now() - t; });
  console.log(`64×64, 61 frames: stepping through every frame took ${Math.round(ms)} ms`);
  expect(ms).toBeLessThan(3000);
  await page.selectOption('#tlLoop', 'pingpong').catch(() => page.evaluate(() => { const s = document.getElementById('tlLoop'); s.value = 'pingpong'; s.dispatchEvent(new Event('change')); }));
  await click(page, 'tlPlay');
  await page.waitForTimeout(400);
  expect((await anim(page)).playing).toBe(true);
  await click(page, 'tlPlay');
  expect((await anim(page)).playing).toBe(false);
  await page.keyboard.press('KeyJ');                                  // onion skin on, then draw with it showing
  await dot(page, 10, 40);
  expect((await pixel(page, 10, 40))[3]).toBe(255);
});

test('a Stage A2 (v3) file opens as a single frame', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const v3 = { app: 'PixelForge', format: 'pixelforge-project', version: 3, width: 8, height: 8, infinite: false, chunkSize: 64, active: 0, palette: [], recent: [],
    layers: [{ name: 'A2 layer', visible: true, opacity: 1, chunks: [{ x: 0, y: 0, rle: [0, 1, 4282449151, 1, 0, 4094] }] }] };
  await page.setInputFiles('#fileInput', { name: 'v3.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(v3)) });
  await expect.poll(async () => (await page.evaluate(() => window.PixelForge.info())).w).toBe(8);
  expect((await anim(page)).frames).toBe(1);
  expect((await pixel(page, 0, 0))[3]).toBe(0);
  expect((await pixel(page, 1, 0))[3]).toBe(255);
});
