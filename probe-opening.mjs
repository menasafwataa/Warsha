// مراجعة ٣: عميل عليه رصيد افتتاحي ٢٠٠٠ من غير أي أمر — هل الرقم بيظهر في قايمة العملاء؟
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://x.test/Warsha/?demo=1#/customers', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
w.HTMLCanvasElement.prototype.getContext = () => null;
w.scrollTo = () => {};
w.structuredClone = (v) => structuredClone(v);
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
  const tx = db.transaction(['settings', 'workshops', 'customers'], 'readwrite');
  tx.objectStore('settings').put({ key: 'main', value: seed });
  tx.objectStore('settings').put({ key: 'current', value: { workshopId: 'ws-main' } });
  tx.objectStore('workshops').put({ id: 'ws-main', name: 'ورشة الاختبار', phone: '01000000000', settings: seed });
  tx.objectStore('customers').put({ id: 'c-open', workshopId: 'ws-main', name: 'عميل قديم', phone: '01099999999', openingBalance: 2000, createdAt: new Date().toISOString() });
  tx.oncomplete = res; tx.onerror = res;
});
db.close();

w.eval(bundle);
let text = '';
for (let i = 0; i < 30; i++) {
  await new Promise((r) => setTimeout(r, 150));
  const v = w.document.querySelector('#view');
  text = (v ? v.textContent : '').replace(/\s+/g, ' ').trim();
  if (text.length > 80) break;
}
const idx = text.indexOf('عميل قديم');
console.log(JSON.stringify({
  listShowsOpening: /2,000|2000/.test(text),
  around: idx >= 0 ? text.slice(idx, idx + 90) : text.slice(0, 200),
  head: text.slice(0, 200)
}));
process.exit(0);
