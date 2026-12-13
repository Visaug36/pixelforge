// Shared helpers for the PixelForge browser tests (dev-only).
const path = require('path');
const { expect } = require('@playwright/test');

const APP = 'file://' + path.resolve(__dirname, '../../index.html');
const SHOTS = path.resolve(__dirname, '../../docs/screenshots');

// Open the app and record every request that is not to the local file itself.
async function openApp(page, opts = {}) {
  const external = [];
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) external.push(u); });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  if (opts.init) await page.addInitScript(opts.init);
  await page.goto(opts.url || APP);
  await page.waitForFunction(() => !!window.PixelForge);
  return { external, errors };
}

// Screen position (CSS px, page coordinates) of the centre of board cell (x, y).
async function cellPoint(page, x, y) {
  return page.evaluate(([cx, cy]) => {
    const c = document.getElementById('board').getBoundingClientRect();
    const info = window.PixelForge.info();
    // the board is centred by fitView; read its offset from the debug hook
    const v = window.PixelForge.view();
    return { x: c.left + (v.ox + (cx + 0.5) * v.scale) / v.dpr, y: c.top + (v.oy + (cy + 0.5) * v.scale) / v.dpr, info };
  }, [x, y]);
}

// Dispatch synthetic pointer events (works the same in every engine, incl. touch on desktop builds).
async function pointer(page, type, x, y, o = {}) {
  await page.evaluate(([type, x, y, o]) => {
    const target = type === 'pointerdown' ? document.getElementById('board') : window;
    target.dispatchEvent(new PointerEvent(type, Object.assign({ clientX: x, clientY: y, bubbles: true, cancelable: true,
      pointerId: 1, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1, isPrimary: true }, o)));
  }, [type, x, y, o]);
}

// Several pointer events in one go, so quick gestures (taps) stay quick in slower engines.
async function pointers(page, list) {
  await page.evaluate(list => { for (const [type, x, y, o] of list) { const target = type === 'pointerdown' ? document.getElementById('board') : window;
    target.dispatchEvent(new PointerEvent(type, Object.assign({ clientX: x, clientY: y, bubbles: true, cancelable: true,
      pointerId: 1, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1, isPrimary: true }, o || {}))); } }, list);
}

async function dismissStart(page) {
  const btn = page.locator('#startDraw');
  if (await btn.isVisible()) await btn.click();
  const skip = page.locator('#tourSkip');
  if (await skip.isVisible()) await skip.click();
}

// A fresh page on the same app (shares localStorage and IndexedDB), in place of page.reload(), which now and
// then never hands its page back to the test in WebKit.
async function reopen(page, opts = {}) {
  const p = await page.context().newPage(); await openApp(p, opts); await page.close(); return p;
}
// Init script that hides the File System Access pickers, so saves become plain downloads tests can catch.
const NO_FS_PICKER = 'try{ Object.defineProperty(window,"showSaveFilePicker",{value:undefined,configurable:true}); Object.defineProperty(window,"showOpenFilePicker",{value:undefined,configurable:true}); }catch(e){}';

const pixel = (page, x, y) => page.evaluate(([x, y]) => window.PixelForge.pixel(x, y), [x, y]);
const info = page => page.evaluate(() => window.PixelForge.info());

module.exports = { APP, SHOTS, openApp, reopen, NO_FS_PICKER, cellPoint, pointer, pointers, dismissStart, pixel, info, expect };
