// "Before" screenshots of PixelForge 1.x. CI writes the old index.html to the path in PF_BEFORE and runs this file.
const path = require('path');
const { test } = require('@playwright/test');
const { SHOTS } = require('./helpers');

const SIZES = { desktop: { width: 1440, height: 900 }, tablet: { width: 1024, height: 768 }, phone: { width: 390, height: 844 } };

for (const [size, vp] of Object.entries(SIZES)) {
  test(`before: ${size}`, async ({ browser }) => {
    test.skip(!process.env.PF_BEFORE || test.info().project.name !== 'chromium', 'set PF_BEFORE to the old index.html');
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto('file://' + path.resolve(process.env.PF_BEFORE));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SHOTS, 'before', `v1-${size}.png`) });
    await ctx.close();
  });
}
