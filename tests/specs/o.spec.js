// Stage O: polish. Command palette, your own shortcuts, the history panel, recent projects and crash restore,
// motion and focus settings, sounds off by default, and the skip link.
const { test } = require('@playwright/test');
const { openApp, reopen, dismissStart, cellPoint, pointer, pixel, info, expect } = require('./helpers');
const PF = (page, fn, arg) => page.evaluate(fn, arg);
async function dot(page, x, y) { const p = await cellPoint(page, x, y); await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointerup', p.x, p.y); }

test('the command palette runs tools and opens anything by name', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await PF(page, () => window.PixelForge.newSprite('Treasure chest', 16, 16));
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.locator('#cmdModal')).toHaveClass(/show/);
  await page.locator('#cmdInput').fill('eraser'); await page.keyboard.press('Enter');
  await expect(page.locator('#cmdModal')).not.toHaveClass(/show/);
  expect((await info(page)).tool).toBe('eraser');
  await page.locator('#cmdBtn').click(); await page.locator('#cmdInput').fill('worlds');
  await expect(page.locator('#cmdList .cmd-it').first()).toContainText('Worlds'); await page.keyboard.press('Enter');
  await expect(page.locator('#worldStudio')).toHaveClass(/show/);
  await page.keyboard.press('ControlOrMeta+k'); await page.locator('#cmdInput').fill('treasure');
  await page.locator('#cmdList .cmd-it', { hasText: 'Treasure chest' }).click();
  await expect(page.locator('#worldStudio')).not.toHaveClass(/show/);
  expect((await info(page)).w).toBe(16);
});

test('your own shortcuts work, win over built-in ones, and are remembered', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.keyboard.press('ControlOrMeta+k'); await page.locator('#cmdKeys').click();
  await expect(page.locator('#keysModal')).toHaveClass(/show/);
  await page.locator('#keysSearch').fill('Library');
  await page.locator('.key-row', { hasText: 'Library' }).first().locator('[data-kset]').click();
  await page.keyboard.press('Shift+P');
  await expect(page.locator('.key-row', { hasText: 'Library' }).first().locator('kbd')).toContainText('P');
  await page.locator('#keysDone').click();
  await page.keyboard.press('Shift+P'); await expect(page.locator('#libPanel')).toHaveClass(/show/);
  await page.keyboard.press('Escape');
  await PF(page, () => window.PixelForge.setKey('tool.fill', 'B'));
  await page.keyboard.press('b'); expect((await info(page)).tool).toBe('fill');
  page = await reopen(page); await dismissStart(page).catch(() => {});
  expect(await PF(page, () => window.PixelForge.actionKeys('go.library'))).toBe('Shift+P');
});

test('the history panel jumps back and forward through steps', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await dot(page, 1, 1); await dot(page, 2, 2); await dot(page, 3, 3);
  await page.locator('#histBtn').click();
  await expect(page.locator('#histList .hp-it')).toHaveCount(4);
  await page.locator('#histList .hp-it').first().click();
  expect((await pixel(page, 1, 1))[3]).toBe(0); expect((await pixel(page, 3, 3))[3]).toBe(0);
  await expect(page.locator('#histList .hp-it.future')).toHaveCount(3);
  await page.locator('#histList .hp-it').nth(2).click();
  expect((await pixel(page, 2, 2))[3]).toBe(255); expect((await pixel(page, 3, 3))[3]).toBe(0);
  await page.locator('#histClose').click(); await expect(page.locator('#histPanel')).toBeHidden();
});

test('recent projects are kept, and a damaged autosave offers the last copy', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await PF(page, () => window.PixelForge.newSprite('Keep me', 12, 12));
  await PF(page, () => window.PixelForge.saveRecentNow());
  await PF(page, () => window.PixelForge.runAction('file.recent'));
  await expect(page.locator('#recentList .rp-it')).toHaveCount(1);
  await page.locator('#recentClose').click();
  await page.waitForTimeout(700);
  await page.evaluate(() => { localStorage.setItem('pixelforge:autosave', '{"broken'); });
  page = await reopen(page);
  await expect(page.locator('#confirmModal')).toHaveClass(/show/, { timeout: 8000 });
  await page.locator('#cfOk').click();
  await expect.poll(async () => (await PF(page, () => window.PixelForge.library())).assets.map(a => a.name)).toContain('Keep me');
});

test('comfort settings: motion, focus rings, sounds off by default, and a skip link', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  expect((await PF(page, () => window.PixelForge.settings())).sounds).toBe(false);
  await page.locator('#settingsBtn').click();
  await page.selectOption('#setMotion', 'reduce');
  expect(await PF(page, () => window.PixelForge.motion())).toBe('reduce');
  await page.locator('#setFocus').click();
  expect(await page.evaluate(() => document.documentElement.dataset.focus)).toBe('strong');
  await page.locator('#settingsClose').click();
  // The skip link is the first thing on the page, so it is the first stop for Tab, and it shows itself when focused.
  // (Browsers carry on Tab from the last button used, so focus it directly rather than tabbing from the settings.)
  expect(await page.evaluate(() => document.body.firstElementChild.className)).toBe('skip-link');
  await page.locator('.skip-link').focus();
  await expect(page.locator('.skip-link')).toBeFocused();
  expect((await page.locator('.skip-link').boundingBox()).y).toBeGreaterThanOrEqual(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('.skip-link')).not.toBeFocused();
});
