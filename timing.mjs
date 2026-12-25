// قياس زمن أول رسم: من أول بايت (بداية eval) لآخر إطار مرسوم (rAF مرتين).
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const route = process.argv[2];
const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');

const dom = new JSDOM(html, { url: 'https://x.test/Warsha/?demo=1#' + route, runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
w.HTMLCanvasElement.prototype.getContext = () => null;
w.scrollTo = () => {}; w.structuredClone = (v) => structuredClone(v);
Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: async () => ({}), getRegistrations: async () => [], ready: Promise.resolve({ controller: null }), addEventListener() {}, removeEventListener() {}, controller: null }, configurable: true });
const { IDBFactory, IDBKeyRange } = await import('fake-indexeddb');
w.indexedDB = new IDBFactory(); w.IDBKeyRange = IDBKeyRange;
try { Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true }); } catch (e) { void e; }
w.console.error = () => {}; w.console.warn = () => {};

const STORES = ['customers','orders','invoices','settings','workers','wages','attendance','expenses','workshops','maintenance','payments','suppliers','supplierMoves','deliveries','issues','offcuts','supplierPrices','returns','purchases','transfers','reconciliations','counts','adjustments','purchaseRequests','paintings','paintingReturns','accessoryDeliveries','accessoryIssues','accessoryAdjustments','quotes','measurements','rooms','designs','scans','remakes','media','gallery','warehouses','stockTransfers','syncops','syncdocs','syncconflicts','syncmeta'];
const req = w.indexedDB.open('sanaie-alumetal', 17);
await new Promise((res, rej) => { req.onupgradeneeded = () => { const db = req.result; for (const n of STORES) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n, { keyPath: n === 'settings' ? 'key' : 'id' }); }; req.onsuccess = res; req.onerror = rej; });
const db = req.result;
const { cloneSettings, DEFAULT_SETTINGS } = await import('/workspace/Warsha/settings.js');
const seed = cloneSettings(DEFAULT_SETTINGS);
seed.workshop = { ...(seed.workshop || {}), name: 'ورشة الاختبار', phone: '01000000000' };
seed.workshopIdentityConfirmed = true; seed.profileChoicesConfirmed = true;
await new Promise((res) => {
  const tx = db.transaction(['settings', 'workshops'], 'readwrite');
  tx.objectStore('settings').put({ key: 'main', value: seed });
  tx.objectStore('settings').put({ key: 'current', value: { workshopId: 'ws-main' } });
  tx.objectStore('workshops').put({ id: 'ws-main', name: 'ورشة الاختبار', phone: '01000000000', settings: seed });
  tx.oncomplete = res; tx.onerror = res;
});
db.close();

const t0 = Date.now();
w.eval(bundle);
// استنى لحد ما الشاشة تترسم فعلًا (مش طول النص)
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 50));
  const v = w.document.querySelector('#view');
  if (v && !v.querySelector('.skel') && v.textContent.trim().length > 5) break;
}
await new Promise((r) => w.requestAnimationFrame(() => w.requestAnimationFrame(r)));
const ms = Date.now() - t0;
const v = w.document.querySelector('#view');
console.log(JSON.stringify({ route, ms, len: (v ? v.textContent.trim().length : 0) }));
process.exit(0);
