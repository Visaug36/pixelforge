// Stage L: Lore & Story Studio. Entries from templates, fields, links, @mentions, the relationship web,
// the family tree, the timeline, map pins, stories with art, storyboard pages and saving.
const { test } = require('@playwright/test');
const { openApp, reopen, dismissStart, expect } = require('./helpers');
const PF = (page, fn, arg) => page.evaluate(fn, arg);

test('an entry from a template, with fields and a link, shows in the web', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await page.evaluate(() => document.getElementById('libBtn').click());
  await page.locator('#loreNewBtn').click();
  await expect(page.locator('#loreStudio')).toHaveClass(/show/);
  await page.locator('[data-tpl="hero"]').click();
  await page.locator('#askInput').fill('Aria'); await page.locator('#askOk').click();
  await expect(page.locator('#loName')).toHaveValue('Aria');
  await expect(page.locator('#loFields .lo-f')).toHaveCount(5);
  await page.locator('[data-fv="0"]').fill('17'); await page.locator('[data-fv="0"]').dispatchEvent('change');
  const town = await PF(page, () => window.PixelForge.newLore('Brightwater', 'town'));
  const hero = await PF(page, () => window.PixelForge.library().assets.find(a => a.name === 'Aria').id);
  await PF(page, id => window.PixelForge.openLore(id), hero);
  await page.selectOption('#loRel', 'lives in'); await page.selectOption('#loTo', town); await page.locator('#loAddLink').click();
  await expect(page.locator('#loLinks .lo-l')).toHaveCount(1);
  const d = await PF(page, id => window.PixelForge.loreData(id), hero);
  expect(d.data.fields[0]).toEqual(['Age', '17']);
  expect(d.data.links).toEqual([{ to: town, rel: 'lives in' }]);
  await page.locator('[data-lview="web"]').click();
  await expect(page.locator('#lwWrap .lw-n')).toHaveCount(2);
  await expect(page.locator('#lwWrap line')).toHaveCount(1);
  await page.locator('#lwWrap .lw-n').first().dblclick();
  await expect(page.locator('#lpEntry')).toBeVisible();
});

test('typing @ mentions an entry and makes a backlink', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const town = await PF(page, () => window.PixelForge.newLore('Brightwater', 'town'));
  const hero = await PF(page, () => window.PixelForge.newLore('Aria', 'hero'));
  await PF(page, id => window.PixelForge.openLore(id), hero);
  await page.locator('#loBody').click(); await page.keyboard.press('Control+End');
  await page.keyboard.type(' Visits @Brigh');
  await expect(page.locator('#lorePop')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#loBody .mention')).toHaveText('@Brightwater');
  await page.waitForTimeout(600);
  expect(await PF(page, id => window.PixelForge.loreBacklinks(id), town)).toContain('mentioned in:Aria');
  await page.locator('#loBody .mention').click();
  await expect(page.locator('#loName')).toHaveValue('Brightwater');
  await expect(page.locator('#loBacklinks')).toContainText('Aria');
});

test('family tree and timeline come from links and years', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const ids = await page.evaluate(() => { const P = window.PixelForge; const k = P.newLore('Old King', 'villain'), q = P.newLore('Queen Mira', 'npc'), a = P.newLore('Aria', 'hero'), b = P.newLore('Battle of Ash', 'event');
    P.loreLink(k, 'parent of', a); P.loreLink(a, 'child of', q); P.loreLink(q, 'spouse of', k);
    P.loreSetData(k, { date: { year: -20, end: 40, label: '' } }); P.loreSetData(b, { date: { year: 31, end: null, label: 'Autumn, year 31' } }); P.loreLink(b, 'related to', a); P.openLore(a); return { k, q, a, b }; });
  await page.locator('[data-lview="tree"]').click();
  await expect(page.locator('#ltWrap .lt-n')).toHaveCount(3);
  expect(await PF(page, () => window.PixelForge.loreTree())).toEqual([['Old King', 'Queen Mira'], ['Aria']]);
  await page.locator('[data-lview="time"]').click();
  await expect(page.locator('#ltList .tl-row')).toHaveCount(2);
  await expect(page.locator('#ltList .tl-row').nth(1)).toContainText('Autumn, year 31');
  await expect(page.locator('#ltList .tl-row').nth(1).locator('.lo-chip')).toHaveText(['Aria']);
  await page.locator('#ltList .tl-t', { hasText: 'Old King' }).click();
  await expect(page.locator('#loName')).toHaveValue('Old King');
  expect(ids.k).toBeTruthy();
});

test('pins on a map open their entry, and map objects can link lore', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  await PF(page, () => window.PixelForge.newMap('World', 20, 15));
  const town = await PF(page, () => window.PixelForge.newLore('Brightwater', 'town'));
  await PF(page, id => window.PixelForge.openLore(id), town);
  await page.locator('[data-lview="map"]').click();
  await page.locator('#lmPin').click();
  // Click the map image itself (scrolled into view first; on a phone it sits below the fold)
  const img = page.locator('#lmWrap img'); await img.scrollIntoViewIfNeeded(); const box = await img.boundingBox();
  await img.click({ position: { x: box.width * 0.33, y: box.height * 0.5 } });
  await expect(page.locator('#lmWrap .lo-pin')).toHaveCount(1);
  expect((await PF(page, id => window.PixelForge.pinsOf(id), town))[0]).toMatchObject({ map: 'World', x: 96, y: 112 });
  await page.locator('[data-lview="entry"]').click(); await page.locator('[data-lview="map"]').click();
  await page.locator('#lmWrap .lo-pin').click();
  await expect(page.locator('#lpEntry')).toBeVisible(); await expect(page.locator('#loName')).toHaveValue('Brightwater');
  // In the Map Studio, the pin is an object with an "Open its lore" button
  const mapId = await PF(page, () => window.PixelForge.library().assets.find(a => a.type === 'map').id);
  await PF(page, id => window.PixelForge.openAsset(id), mapId);
  await page.locator('[data-mtool="object"]').click();
  expect((await PF(page, () => window.PixelForge.map())).objects).toBe(1);
  await expect(page.locator('#moLoreSel')).toHaveCount(1);
});

test('stories: chapters, mentions, art, storyboard PNG, and saving everything', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const sprite = await PF(page, () => window.PixelForge.newSprite('Hero art', 16, 16));
  const hero = await PF(page, () => window.PixelForge.newLore('Aria', 'hero'));
  await PF(page, () => window.PixelForge.newStory('The Long Road'));
  await expect(page.locator('#stWrite')).toBeVisible();
  await page.locator('#chBody').click(); await page.keyboard.type('Once @Ari'); await page.keyboard.press('Enter'); await page.keyboard.type('left home.');
  await page.locator('#chBody').evaluate(el => el.blur());
  await page.locator('.lo-tb[data-for="chBody"] [data-rt="art"]').click();
  await page.locator('#pickGrid .pick-it', { hasText: 'Hero art' }).click();
  await expect(page.locator('#chBody img')).toHaveCount(1);
  await expect(page.locator('#chWords')).toContainText('word');
  await page.waitForTimeout(600);
  const sid = await PF(page, () => window.PixelForge.library().assets.find(a => a.type === 'story').id);
  const st = await PF(page, id => window.PixelForge.storyData(id), sid);
  expect(st.chapters[0].html).toContain(`data-id="${hero}"`);
  expect(st.chapters[0].html).toContain(`data-asset="${sprite}"`);
  await page.locator('#stAddCh').click(); await expect(page.locator('#chTitle')).toHaveValue('Chapter 2');
  await page.locator('#stAddBoard').click(); await expect(page.locator('#sbGrid .sb-panel')).toHaveCount(2);
  await page.locator('#sbGrid .sb-art').first().click(); await page.locator('#pickGrid .pick-it', { hasText: 'Hero art' }).click();
  await page.locator('[data-sb="bubble"]').first().fill('We go north!'); await page.locator('[data-sb="bubble"]').first().dispatchEvent('change');
  const dl = page.waitForEvent('download'); await page.locator('#sbPng').click(); const f = await dl;
  expect(f.suggestedFilename()).toMatch(/\.png$/);
  // save and load the whole project
  await PF(page, () => window.PixelForge.loreFlush());
  const saved = await page.evaluate(() => JSON.stringify(window.PixelForge.serialize()));
  page = await reopen(page); await dismissStart(page).catch(() => {});
  await page.evaluate(t => window.PixelForge.openBytes('p.json', Array.from(new TextEncoder().encode(t)), 'application/json'), saved);
  await expect.poll(async () => (await PF(page, () => window.PixelForge.library())).assets.filter(a => a.type === 'story' || a.type === 'lore').length).toBe(2);
  const back = await PF(page, id => window.PixelForge.storyData(id), sid);
  expect(back.chapters.length).toBe(2); expect(back.boards[0].panels[0]).toMatchObject({ asset: sprite, bubble: 'We go north!' });
  expect(back.chapters[0].html).toContain(`data-id="${hero}"`);
});

test('pasted or loaded HTML is cleaned', async ({ page }) => {
  await openApp(page); await dismissStart(page);
  const out = await PF(page, () => window.PixelForge.loreClean('<div onclick="x()">Hi<script>alert(1)</script><img src="http://example.com/x.png" onerror="y()"><a href="http://example.com">a link</a><b style="color:red">bold</b></div>'));
  expect(out).toBe('<p>Hia link<b>bold</b></p>');
});
