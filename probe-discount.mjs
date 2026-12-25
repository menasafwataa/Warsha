// مراجعة ٢: أمر فيه خصم — هل سطر الخصم بيظهر والأرقام بتجمع؟
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://x.test/Warsha/?demo=1#/order/demo-o2', runScripts: 'outside-only', pretendToBeVisual: true });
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
// أمر بخصم: بنود ١٢٠٠ + نقل ١٠٠ = ١٣٠٠، خصم ٥٠، الإجمالي ١٢٥٠
const order = {
  id: 'demo-o2', workshopId: 'ws-main', date: '2026-12-20', status: 'making', customerId: 'demo-c1',
  customer: { name: 'وليد عادل', phone: '01001234567' },
  lines: [{ id: 'l1', name: 'شباك سحّاب', size: '200 × 120', count: 1, areaM2: 2.4, pricePerM2: 500, total: 1200, unitId: 'u1' }],
  units: [{ id: 'u1', type: 'sliding', widthCm: 200, heightCm: 120, leaves: 2 }],
  extraLines: [{ id: 'e1', name: 'نقل', amount: 100 }],
  itemsTotal: 1200, extrasTotal: 100, discount: { type: 'amount', value: 50 }, discountAmount: 50,
  taxAmount: 0, total: 1250, areaM2: 2.4, createdAt: new Date().toISOString()
};
await new Promise((res) => {
  const tx = db.transaction(['settings', 'workshops', 'orders', 'customers'], 'readwrite');
  tx.objectStore('settings').put({ key: 'main', value: seed });
  tx.objectStore('settings').put({ key: 'current', value: { workshopId: 'ws-main' } });
  tx.objectStore('workshops').put({ id: 'ws-main', name: 'ورشة الاختبار', phone: '01000000000', settings: seed });
  tx.objectStore('orders').put(order);
  tx.objectStore('customers').put({ id: 'demo-c1', workshopId: 'ws-main', name: 'وليد عادل', phone: '01001234567' });
  tx.oncomplete = res; tx.onerror = res;
});
db.close();

w.eval(bundle);
let text = '';
for (let i = 0; i < 30; i++) {
  await new Promise((r) => setTimeout(r, 150));
  const v = w.document.querySelector('#view');
  text = (v ? v.textContent : '').replace(/\s+/g, ' ').trim();
  if (text.length > 200) break;
}
const has = (s) => text.includes(s);
console.log(JSON.stringify({
  hasDiscountLine: /خصم/.test(text),
  discountCtx: (text.match(/[^\n]{0,40}خصم[^\n]{0,40}/) || [''])[0],
  total1250: has('1,250'),
  items1200: has('1,200'),
  extras100: has('100'),
  snippet: text.slice(0, 260)
}));
process.exit(0);
