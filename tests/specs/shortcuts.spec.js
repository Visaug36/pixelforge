// Shortcut labels follow the computer: Ctrl on Windows / Linux / ChromeOS, ⌘ on Mac.
const { test } = require('@playwright/test');
const { openApp, expect } = require('./helpers');

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
const WIN_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

for (const [os, ua, undo, redo] of [['Mac', MAC_UA, 'Undo · ⌘Z', 'Redo · ⌘⇧Z'], ['Windows', WIN_UA, 'Undo · Ctrl+Z', 'Redo · Ctrl+Shift+Z']]) {
  test(`labels read ${undo} on ${os}`, async ({ browser }) => {
    test.skip(test.info().project.name !== 'chromium', 'user-agent override checked once, in Chromium');
    const ctx = await browser.newContext({ userAgent: ua });
    const page = await ctx.newPage();
    await page.addInitScript(([mac]) => { Object.defineProperty(navigator, 'platform', { get: () => mac ? 'MacIntel' : 'Win32' }); }, [os === 'Mac']);
    await openApp(page);
    await expect(page.locator('#undoBtn')).toHaveAttribute('data-tip', undo);
    await expect(page.locator('#redoBtn')).toHaveAttribute('data-tip', redo);
    await expect(page.locator('#helpDesc')).toContainText(os === 'Mac' ? 'Mac' : 'Windows');
    await ctx.close();
  });
}

test('the Settings override switches the labels', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => { const s = document.getElementById('keyLabels'); s.value = 'mac'; s.dispatchEvent(new Event('change')); });
  await expect(page.locator('#saveBtn')).toHaveAttribute('data-tip', 'Save project · ⌘S');
  await page.evaluate(() => { const s = document.getElementById('keyLabels'); s.value = 'other'; s.dispatchEvent(new Event('change')); });
  await expect(page.locator('#saveBtn')).toHaveAttribute('data-tip', 'Save project · Ctrl+S');
});
