// Stage K: Voxel Studio. Building with the mouse, undo, parts and poses, renders to sprites, and .vox/.obj/.glb.
const { test } = require('@playwright/test');
const { openApp, dismissStart, info, expect } = require('./helpers');
const vox = page => page.evaluate(() => window.PixelForge.vox());
const total = v => v.parts.reduce((n, p) => n + p.count, 0);

test('a new model opens from the library and builds on the ground with the mouse', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.locator('#vxNewBtn').click();
  await page.locator('#askInput').fill('Hero 3D'); await page.locator('#askOk').click();
  await expect(page.locator('#vxStudio')).toHaveClass(/show/);
  const v0 = await vox(page);
  expect(v0.parts.map(p => p.name)).toEqual(['Legs', 'Body', 'Left arm', 'Right arm', 'Head']);
  test.skip(!v0.gl, 'this browser has no WebGL here');
  await page.evaluate(() => window.PixelForge.voxState({ part: 0, tool: 'add' }));
  const p = await page.evaluate(() => window.PixelForge.voxScreen(3.5, 0, 3.5));
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up();
  expect(total(await vox(page))).toBe(total(v0) + 1);
  await page.keyboard.press('ControlOrMeta+z');
  expect(total(await vox(page))).toBe(total(v0));
});

test('mirror, box, parts, poses and sprites', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => window.PixelForge.newVox(16, false));
  await page.evaluate(() => { const P = window.PixelForge; P.voxState({ tool: 'add' }); });
  await page.locator('#vxMirX').click();
  await page.evaluate(() => window.PixelForge.voxSet(2, 0, 2, 1));
  expect(total(await vox(page))).toBe(2);
  await page.locator('#vxAddPart').click(); await page.locator('#askInput').fill('Hat'); await page.locator('#askOk').click();
  expect((await vox(page)).parts.length).toBe(2);
  await page.locator('#vxModeBtn').click();
  await expect(page.locator('#vxPose')).toBeVisible();
  await page.locator('#vxAddFrame').click();
  expect((await vox(page)).frames).toBe(2);
  const v = await vox(page);
  test.skip(!v.gl, 'this browser has no WebGL here');
  const counts = await page.evaluate(() => window.PixelForge.voxRenderCount(32, 'iso4'));
  expect(counts.length).toBe(4); expect(counts.every(n => n > 0)).toBe(true);
  const id = await page.evaluate(() => window.PixelForge.voxSprite());
  await page.evaluate(i => window.PixelForge.openAsset(i), id);
  expect((await info(page)).w).toBe(32);
});

test('.vox, .obj and .glb come out right, and .vox comes back in', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => window.PixelForge.newVox(32, true));
  const bytes = await page.evaluate(() => window.PixelForge.voxVox());
  expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('VOX ');
  expect(await page.evaluate(b => window.PixelForge.voxParse(b), bytes)).toMatchObject({ size: [32, 32, 32], parts: 1 });
  const glb = await page.evaluate(() => window.PixelForge.voxGlb());
  expect(glb.slice(0, 4)).toEqual([103, 108, 84, 70]);
  const obj = await page.evaluate(() => window.PixelForge.voxObj());
  expect(obj.obj).toContain('usemtl'); expect(obj.mtl).toContain('newmtl');
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.setInputFiles('#libInput', { name: 'statue.vox', mimeType: 'application/octet-stream', buffer: Buffer.from(bytes) });
  await expect.poll(async () => (await page.evaluate(() => window.PixelForge.library())).assets.some(a => a.name === 'statue' && a.type === 'voxel')).toBe(true);
});
