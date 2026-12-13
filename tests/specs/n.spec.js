// Stage N: export everything. Lore and stories as PDF, Markdown, HTML and JSON; printable character cards;
// a world as a ZIP of folders, a world book PDF and an offline HTML wiki; and adding each of them back.
const { test } = require('@playwright/test');
const { openApp, NO_FS_PICKER, dismissStart, expect } = require('./helpers');
const PF = (page, fn, arg) => page.evaluate(fn, arg);
const latin = a => Buffer.from(a).toString('latin1');

// WebKit's test downloads swap spaces for underscores in the name it reports; the app itself asks for the spaced name.
const fileName = d => d.suggestedFilename().replace(/_/g, ' ');

test('a lore entry exports as PDF, Markdown, HTML and JSON from its side panel', async ({ page }) => {
  await openApp(page, { init: NO_FS_PICKER }); await dismissStart(page);
  await PF(page, () => window.PixelForge.newWorld('Ardent', 'fantasy'));
  const hero = await PF(page, () => window.PixelForge.library().assets.find(a => a.name === 'Sir Bram' && a.type === 'lore').id);
  await PF(page, id => window.PixelForge.openLore(id), hero);
  for (const [fmt, ext] of [['pdf', '.pdf'], ['md', '.md'], ['html', '.html'], ['json', '.pfpack.json'], ['card', ' card.pdf']]) {
    const dl = page.waitForEvent('download'); await page.locator(`#loreSide [data-xp="${fmt}"]`).click(); const f = await dl;
    expect(fileName(f)).toBe('Sir Bram' + ext);
  }
  const pdf = await PF(page, id => window.PixelForge.exportCapture('lore', id, 'pdf', true), hero);
  const t = latin(pdf.bytes); expect(t.startsWith('%PDF-1.4')).toBe(true); expect(t).toContain('/Subtype /Image'); expect(t.trimEnd().endsWith('%%EOF')).toBe(true);
  const md = await PF(page, id => window.PixelForge.exportCapture('lore', id, 'md', 'text'), hero);
  expect(md.text).toContain('# Sir Bram'); expect(md.text).toContain('**Role:** Hero'); expect(md.text).toContain('**@Brightwater**');
  const html = await PF(page, id => window.PixelForge.exportCapture('lore', id, 'html', 'text'), hero);
  expect(html.text).toContain('<h1>Sir Bram</h1>'); expect(html.text).not.toMatch(/https?:\/\/(?!claude)/);
});

test('stories export, and character cards print from the Character Studio', async ({ page }) => {
  await openApp(page, { init: NO_FS_PICKER }); await dismissStart(page);
  await PF(page, () => window.PixelForge.newWorld('Ardent', 'fantasy'));
  const story = await PF(page, () => window.PixelForge.library().assets.find(a => a.type === 'story').id);
  await PF(page, id => window.PixelForge.openAsset(id), story);
  await expect(page.locator('#stWrite')).toBeVisible();
  const dl = page.waitForEvent('download'); await page.locator('#loreSide [data-xp="pdf"]').click(); expect(fileName(await dl)).toBe('The Bell Thief.pdf');
  const md = await PF(page, id => window.PixelForge.exportCapture('story', id, 'md', 'text'), story);
  expect(md.text).toContain('## Chapter 1: Silent bells'); expect(md.text).toContain('**@Sir Bram**');
  const ch = await PF(page, () => window.PixelForge.newChar('knight', 32, 'side'));
  await page.locator('[data-chtab="chSheet"]').click();
  const d2 = page.waitForEvent('download'); await page.locator('#charCardBtn').click(); expect((await d2).suggestedFilename()).toMatch(/card.*\.pdf$|cards\.pdf$/);
  expect(ch).toBeTruthy();
});

test('a world exports as a ZIP, a world book and a wiki, and each comes back in', async ({ page }) => {
  await openApp(page, { init: NO_FS_PICKER }); await dismissStart(page);
  const wid = await PF(page, () => window.PixelForge.newWorld('Ardent', 'fantasy'));
  await PF(page, id => window.PixelForge.openWorlds(id), wid);
  const dl = page.waitForEvent('download'); await page.locator('[data-wx="zip"]').click(); expect(fileName(await dl)).toBe('Ardent.zip');
  const zip = await PF(page, id => window.PixelForge.exportCapture('world', id, 'zip', true), wid);
  const names = await PF(page, b => window.PixelForge.zipList(b), zip.bytes);
  for (const n of ['README.md', 'world.pfworld.json', 'wiki.html', 'maps/Brightwater Vale.png', 'maps/Brightwater Vale.json', 'lore/Character/Sir Bram.md', 'stories/The Bell Thief.md', 'characters/Sir Bram.png']) expect(names).toContain(n);
  const book = await PF(page, id => window.PixelForge.exportCapture('world', id, 'book', true), wid);
  expect(latin(book.bytes).match(/\/Type \/Page\b/g).length).toBeGreaterThan(5);
  const wiki = await PF(page, id => window.PixelForge.exportCapture('world', id, 'wiki', 'text'), wid);
  expect(wiki.text).toContain('Brightwater Vale'); expect(wiki.text).not.toMatch(/<script[^>]+src=|<link[^>]+href=|https?:\/\/(?!claude)/);
  // add each back: ZIP and PDF through the library, the wiki through Open
  for (const [name, bytes] of [['Ardent.zip', zip.bytes], ['Ardent world book.pdf', book.bytes]]) await PF(page, ([n, b]) => window.PixelForge.addBytes(n, b), [name, bytes]);
  await page.evaluate(t => window.PixelForge.openBytes('Ardent wiki.html', Array.from(new TextEncoder().encode(t)), 'text/html'), wiki.text);
  await expect.poll(async () => (await PF(page, () => window.PixelForge.worlds())).length).toBe(5);
  const ws = await PF(page, () => window.PixelForge.worlds());
  for (const w of ws.slice(2)) expect(w.count).toBe(ws[1].count);
  await expect(page.locator('#worldStudio')).toHaveClass(/show/);
});

test('the offline wiki works on its own with no network', async ({ page }) => {
  await openApp(page, { init: NO_FS_PICKER }); await dismissStart(page);
  const wid = await PF(page, () => window.PixelForge.newWorld('Ardent', 'fantasy'));
  const wiki = await PF(page, id => window.PixelForge.exportCapture('world', id, 'wiki', 'text'), wid);
  const requests = []; page.on('request', r => { if (!r.url().startsWith('data:') && !r.url().startsWith('about:')) requests.push(r.url()); });
  await page.setContent(wiki.text);
  await expect(page.locator('#home')).toBeVisible();
  await page.locator('aside nav a', { hasText: 'Sir Bram' }).first().click();
  await expect(page.locator('section.on h1')).toHaveText('Sir Bram');
  await page.locator('section.on a.mention', { hasText: 'Brightwater' }).first().click();
  await expect(page.locator('section.on h1')).toHaveText('Brightwater');
  await page.locator('#q').fill('tobin'); await expect(page.locator('aside nav a:visible')).toHaveCount(1);
  expect(requests).toEqual([]);
});
