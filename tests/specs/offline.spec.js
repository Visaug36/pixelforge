// The app must open from file:// and never touch the network, whatever you do in it.
const { test } = require('@playwright/test');
const { openApp, dismissStart, cellPoint, pointer, expect } = require('./helpers');

test('opens from file:// with zero network requests and no errors', async ({ page }) => {
  const { external, errors } = await openApp(page);
  await dismissStart(page);
  // use a bit of everything: draw, settings, help, export
  const p = await cellPoint(page, 4, 4);
  await pointer(page, 'pointerdown', p.x, p.y); await pointer(page, 'pointermove', p.x + 30, p.y); await pointer(page, 'pointerup', p.x + 30, p.y);
  await page.evaluate(() => document.getElementById('settingsBtn').click());
  await page.locator('.style-card').nth(1).click();
  await page.locator('.buddy-btn').nth(3).click();
  await page.locator('#settingsClose').click();
  await page.evaluate(() => document.getElementById('helpBtn').click());
  await page.locator('#helpClose').click();
  await page.waitForTimeout(300);
  expect(errors, 'page errors').toEqual([]);
  expect(external, 'network requests').toEqual([]);
});
