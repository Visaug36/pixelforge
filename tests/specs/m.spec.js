// Stage M: Worlds dashboard. Templates, the overview, search, moving things between worlds,
// backup and restore, duplicating, the library's world filter, and old projects getting a world.
const { test } = require('@playwright/test');
const { openApp, reopen, NO_FS_PICKER, dismissStart, expect } = require('./helpers');
const PF = (page, fn, arg) => page.evaluate(fn, arg);

test('a new world from a template has a map, characters, lore and a story', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.locator('#worldsBtn').click();
  await expect(page.locator('#worldStudio')).toHaveClass(/show/);
  await expect(page.locator('#wdBody .wd-card')).toHaveCount(1);
  await page.locator('#wdNew').click();
  await page.locator('[data-wtpl="fantasy"]').click();
  await page.locator('#wdTplName').fill('Ardent'); await page.locator('#wdTplOk').click();
  await expect(page.locator('#wdName')).toHaveValue('Ardent');
  await expect(page.locator('.wd-map img')).toHaveCount(1);
  await expect(page.locator('.wd-box', { hasText: 'Main characters' }).locator('.wd-it')).not.toHaveCount(0);
  await expect(page.locator('.wd-box', { hasText: 'Timeline' }).locator('.lo-item')).toHaveCount(2);
  const ws = await PF(page, () => window.PixelForge.worlds());
  expect(ws.length).toBe(2); const ard = ws.find(w => w.name === 'Ardent'); expect(ard.current).toBe(true); expect(ard.count).toBeGreaterThan(12);
  // the library now shows only this world
  await page.locator('#wdLib').click();
  await expect(page.locator('#libPanel')).toHaveClass(/show/);
  await expect(page.locator('#libCount')).toContainText(`${ard.count} of`);
  await page.selectOption('#libWorld', '*');
  await expect(page.locator('#libCount')).toContainText(`${ard.count + 1} of`);
});

test('search finds things in every world, and opening one switches world', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await PF(page, () => { window.PixelForge.newWorld('Ardent', 'fantasy'); window.PixelForge.newWorld('Station', 'scifi'); });
  await PF(page, () => window.PixelForge.openWorlds(null));
  await expect(page.locator('#wdBody .wd-card')).toHaveCount(3);
  await page.locator('#wdSearch').fill('clappers');
  await expect(page.locator('#wdBody .wd-res button')).toHaveCount(1);
  await expect(page.locator('#wdBody .wd-res button')).toContainText('The Bell Thief');
  await page.locator('#wdBody .wd-res button').click();
  await expect(page.locator('#loreStudio')).toHaveClass(/show/);
  const ard = (await PF(page, () => window.PixelForge.worlds())).find(w => w.name === 'Ardent');
  expect(await PF(page, () => window.PixelForge.world())).toBe(ard.id);
});

test('move things between worlds by selecting them, then back up, restore and duplicate', async ({ page }) => {
  await openApp(page, { init: NO_FS_PICKER }); await dismissStart(page);
  const ids = await PF(page, () => { const P = window.PixelForge; const a = P.newWorld('Alpha', 'platformer'); const b = P.newWorld('Beta', 'empty'); return { a, b }; });
  await PF(page, id => window.PixelForge.openWorlds(id), ids.a);
  await page.locator('.wd-it', { hasText: 'Slime' }).filter({ has: page.locator('input[type=checkbox]') }).first().locator('input[type=checkbox]').check();
  await expect(page.locator('#wdMove')).toBeVisible();
  await page.selectOption('#wdMoveTo', ids.b); await page.locator('#wdMoveGo').click();
  const ws = await PF(page, () => window.PixelForge.worlds());
  expect(ws.find(w => w.id === ids.b).count).toBe(1);
  const backup = await PF(page, id => window.PixelForge.worldBackup(id), ids.a);
  expect(backup.format).toBe('pixelforge-world'); expect(backup.assets.length).toBe(ws.find(w => w.id === ids.a).count);
  const dl = page.waitForEvent('download'); await page.locator('#wdBackup').click(); expect((await dl).suggestedFilename()).toMatch(/\.pfworld\.json$/);
  await page.locator('#wdFile').setInputFiles({ name: 'alpha.pfworld.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.locator('#wdName')).toHaveValue('Alpha (restored)');
  const dup = await PF(page, id => window.PixelForge.duplicateWorld(id), ids.a);
  const all = await PF(page, () => window.PixelForge.worlds());
  expect(all.find(w => w.id === dup)).toMatchObject({ name: 'Copy of Alpha', count: backup.assets.length });
  expect(all.find(w => w.id === dup).cover).not.toBe(all.find(w => w.id === ids.a).cover);
});

test('worlds survive save and open, and old projects get one world', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await PF(page, () => window.PixelForge.newWorld('Ardent', 'fantasy'));
  const saved = await page.evaluate(() => JSON.stringify(window.PixelForge.serialize()));
  page = await reopen(page); await dismissStart(page).catch(() => {});
  await page.evaluate(t => window.PixelForge.openBytes('p.json', Array.from(new TextEncoder().encode(t)), 'application/json'), saved);
  await expect.poll(async () => (await PF(page, () => window.PixelForge.worlds())).map(w => w.name)).toEqual(['My world', 'Ardent']);
  const old = JSON.parse(saved); delete old.library.worlds; delete old.library.world; old.library.assets.forEach(a => delete a.world);
  await page.evaluate(t => window.PixelForge.openBytes('o.json', Array.from(new TextEncoder().encode(t)), 'application/json'), JSON.stringify(old));
  await expect.poll(async () => (await PF(page, () => window.PixelForge.worlds())).length).toBe(1);
  expect((await PF(page, () => window.PixelForge.worlds()))[0].count).toBe(old.library.assets.length);
});
