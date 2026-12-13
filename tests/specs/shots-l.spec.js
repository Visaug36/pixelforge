// Screenshots for Stage L: entries, the web, the family tree, the timeline, map pins and a storyboard.
const path = require('path');
const { test } = require('@playwright/test');
const { openApp, SHOTS } = require('./helpers');
const OUT = path.join(SHOTS, 'after', 'L');

async function world(page) {
  return page.evaluate(() => { const P = window.PixelForge;
    const c1 = P.newChar('knight', 32, 'side'), c2 = P.newChar('mage', 32, 'side'), c3 = P.newChar('villager', 32, 'side');
    const map = P.newMap('The Vale', 24, 16);
    const k = P.newLore('King Oren', 'villain', { char: c1, summary: 'Rules Brightwater with a cold hand.' }), q = P.newLore('Queen Mira', 'npc', { char: c2, summary: 'Keeps the old library.' }),
      a = P.newLore('Aria', 'hero', { char: c3, summary: 'Their daughter, who wants out.' }), t = P.newLore('Brightwater', 'town', { summary: 'A lake town of bells and bridges.' }),
      g = P.newLore('Lantern Guild', 'guild', { summary: 'Keepers of the lake lights.' }), b = P.newLore('Battle of Ash', 'event', { summary: 'The night the north bridge burned.' }),
      m = P.newLore('Tidecraft', 'magic', { summary: 'Water magic paid for with memories.' }), dr = P.newLore('Mirewyrm', 'creature', { summary: 'Sleeps under the lake.' });
    P.loreLink(k, 'parent of', a); P.loreLink(a, 'child of', q); P.loreLink(q, 'spouse of', k); P.loreLink(a, 'lives in', t); P.loreLink(k, 'leader of', t); P.loreLink(a, 'member of', g); P.loreLink(dr, 'enemy of', g); P.loreLink(m, 'related to', q);
    P.loreSetData(k, { date: { year: 250, end: null, label: 'Year 250, born' } }); P.loreSetData(b, { date: { year: 302, end: null, label: 'Year 302' }, html: `<h3>What happened</h3><p><span class="mention" data-id="${a}" contenteditable="false">@Aria</span> held the bridge while <span class="mention" data-id="${g}" contenteditable="false">@Lantern Guild</span> lit the lake.</p>` });
    P.loreSetData(t, { date: { year: 120, end: null, label: 'Year 120, founded' } }); P.loreSetData(a, { date: { year: 284, end: null, label: 'Year 284, born' }, html: `<h3>Looks</h3><p>Short, quick, always has ink on her hands.</p><h3>Story so far</h3><p>Grew up in <span class="mention" data-id="${t}" contenteditable="false">@Brightwater</span>, learning <span class="mention" data-id="${m}" contenteditable="false">@Tidecraft</span> in secret.</p>` });
    return { a, t, map }; });
}
test('after: L lore and story studio', async ({ browser }) => {
  test.skip(test.info().project.name !== 'chromium', 'screenshots are taken once, in Chromium');
  for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await openApp(page, { init: `try{ localStorage.setItem('pixelforge:tourDone','1'); }catch(e){}` });
    await page.locator('#startDraw').click();
    const w = await world(page);
    await page.evaluate(id => window.PixelForge.openLore(id), w.a); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `lore-entry-${name}.png`) });
    if (name === 'desktop') {
      for (const v of ['web', 'tree', 'time']) { await page.locator(`[data-lview="${v}"]`).click(); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, `lore-${v}-desktop.png`) }); }
      await page.evaluate(id => window.PixelForge.openLore(id), w.t); await page.locator('[data-lview="map"]').click(); await page.locator('#lmPin').click();
      const box = await page.locator('#lmWrap img').boundingBox(); await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.45);
      await page.evaluate(id => window.PixelForge.openLore(id), w.a); await page.locator('[data-lview="map"]').click(); await page.locator('#lmPin').click();
      await page.mouse.click(box.x + box.width * 0.62, box.y + box.height * 0.6); await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, 'lore-map-pins-desktop.png') });
      await page.evaluate(() => window.PixelForge.newStory('The Long Road')); await page.locator('#chBody').click();
      await page.keyboard.type('The bells rang twice before @Ari'); await page.keyboard.press('Enter'); await page.keyboard.type('reached the north bridge. Behind her, @Bright'); await page.keyboard.press('Enter'); await page.keyboard.type('was already burning.');
      await page.waitForTimeout(600); await page.screenshot({ path: path.join(OUT, 'story-writer-desktop.png') });
      await page.locator('#stAddBoard').click();
      const arts = page.locator('#sbGrid .sb-art'); for (const [i, nm] of [[0, 'Knight'], [1, 'Mage']]) { await arts.nth(i).click(); await page.locator('#pickGrid .pick-it').filter({ hasText: 'Hero' }).nth(i).click(); }
      await page.locator('[data-sb="bubble"]').nth(0).fill('Hold the bridge!'); await page.locator('[data-sb="bubble"]').nth(0).dispatchEvent('change');
      await page.locator('[data-sb="caption"]').nth(1).fill('The queen watches from the tower.'); await page.locator('[data-sb="caption"]').nth(1).dispatchEvent('change');
      await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'storyboard-desktop.png') });
    }
    await ctx.close();
  }
});
