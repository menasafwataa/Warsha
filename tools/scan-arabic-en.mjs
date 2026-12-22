// بيدوّر على نص عربي بيظهر في الوضع الإنجليزي (نص نظام محفور، مش بيانات مستخدم).
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { DEFAULT_SETTINGS, cloneSettings } from '/workspace/Warsha/settings.js';

const routes = process.argv.slice(2);
const built = await build({ entryPoints: ['/workspace/Warsha/app.js'], bundle: true, format: 'iife', write: false, logLevel: 'error' });
const code = built.outputFiles[0].text;
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');
const AR = /[\u0600-\u06FF]{2,}/;

async function render(route) {
  const dom = new JSDOM(html, { url: 'https://w.test/' + route, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.scrollTo = () => {};
  w.structuredClone = (v) => structuredClone(v);
  Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: async () => ({}), getRegistrations: async () => [], ready: Promise.resolve({ controller: null }), addEventListener() {}, removeEventListener() {}, controller: null }, configurable: true });
  const { IDBFactory, IDBKeyRange } = await import('fake-indexeddb');
  w.indexedDB = new IDBFactory();
  w.IDBKeyRange = IDBKeyRange;
  // إعدادات إنجليزية من أول لحظة — التطبيق بيقرا اللغة وقت الإقلاع
  const seed = cloneSettings(DEFAULT_SETTINGS);
  seed.lang = 'en';
  seed.workshop = { ...(seed.workshop || {}), name: 'Warsha' };
  const req = w.indexedDB.open('sanaie-alumetal');
  await new Promise((res, rej) => { req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' }); }; req.onsuccess = res; req.onerror = rej; });
  const db = req.result;
  await new Promise((res) => {
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put({ key: 'main', value: seed });
    tx.oncomplete = res;
    tx.onerror = res;
  });
  w.eval(code);
  let text = '';
  for (let i = 0; i < 24; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const v = w.document.querySelector('#view');
    text = (v ? v.textContent : '');
    if (text.length > 300) break;
  }
  const found = [...new Set((text.match(new RegExp('[^\\n]{0,40}' + AR.source + '[^\\n]{0,40}', 'g')) || []).map((s) => s.trim()))];
  dom.window.close();
  return found;
}

for (const r of routes) {
  const found = await render(r);
  console.log('== ' + r + ' (' + found.length + ')');
  for (const f of found.slice(0, 12)) console.log('   ' + f);
}
