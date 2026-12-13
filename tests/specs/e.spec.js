// Stage E: palette presets, palette files in and out, sorting, ramps, extract, snap the art, palette-only painting.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, pixel, expect } = require('./helpers');

const PICO = ['#000000', '#1D2B53', '#7E2553', '#008751', '#AB5236', '#5F574F', '#C2C3C7', '#FFF1E8', '#FF004D', '#FFA300', '#FFEC27', '#00E436', '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'];
const pal = page => page.evaluate(() => window.PixelForge.palette());
const preset = (page, id) => page.evaluate(id => document.querySelector(`[data-preset="${id}"]`).click(), id);
async function dot(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }

test('presets load with their names and every file format round-trips', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('palBtn').click());
  await expect(page.locator('.pal-preset')).toHaveCount(7);
  await preset(page, 'pico8');
  expect((await pal(page)).colors).toEqual(PICO);
  for (const fmt of ['gpl', 'hex', 'pal', 'txt', 'ase', 'aco', 'png']) {
    const bytes = await page.evaluate(f => window.PixelForge.paletteFile(f), fmt);
    await preset(page, 'gameboy');
    await page.evaluate(([f, b]) => window.PixelForge.importPalette('mine.' + f, b), [fmt, bytes]);
    await expect.poll(async () => (await pal(page)).colors, fmt).toEqual(PICO);
    await preset(page, 'pico8');
  }
});

test('a palette file picked from disk loads', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const gpl = 'GIMP Palette\nName: Three\nColumns: 3\n#\n255   0   0\tred\n  0 255   0\tgreen\n  0   0 255\tblue\n';
  await page.setInputFiles('#palInput', { name: 'three.gpl', mimeType: 'text/plain', buffer: Buffer.from(gpl) });
  await expect.poll(async () => (await pal(page)).name).toBe('Three');
  expect((await pal(page)).colors).toEqual(['#FF0000', '#00FF00', '#0000FF']);
  await expect(page.locator('#paletteRow .sw[data-hex]')).toHaveCount(3);
});

test('sort, ramp, extract, snap the art and paint only with palette colours', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await preset(page, 'pico8');
  await page.evaluate(() => { const s = document.getElementById('palSort'); s.value = 'light'; s.dispatchEvent(new Event('change')); });
  expect((await pal(page)).colors[0]).toBe('#000000');
  await page.evaluate(() => { document.getElementById('rampSteps').value = '5'; document.getElementById('rampAdd').click(); });
  expect((await pal(page)).colors.length).toBe(21);
  await dot(page, 3, 3);
  const painted = await pixel(page, 3, 3);
  await preset(page, 'gameboy');
  await page.evaluate(() => document.getElementById('palLockSw').click());
  await dot(page, 4, 4);
  const gb = ['#081820', '#346856', '#88C070', '#E0F8D0'];
  const hex = p => '#' + p.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  expect(gb).toContain(hex(await pixel(page, 4, 4)));
  await page.evaluate(() => document.getElementById('palSnap').click());
  expect(gb).toContain(hex(await pixel(page, 3, 3)));
  await page.keyboard.press('ControlOrMeta+z');
  expect(await pixel(page, 3, 3)).toEqual(painted);
  await page.evaluate(() => { document.getElementById('palMax').value = '8'; document.getElementById('palExtract').click(); });
  expect((await pal(page)).colors.length).toBe(2);
  const saved = await page.evaluate(() => window.PixelForge.serialize());
  expect(saved).toMatchObject({ paletteName: 'From your art', palLock: true });
});
