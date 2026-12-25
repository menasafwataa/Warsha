// تحقق بصري: فاتورة ٨٠٠ + مرتجع على الحساب ٢٠٠ + مرتجع كاش ١٠٠ + دفعة ٣٠٠.
// المتوقع: الإجمالي ٨٠٠ · مرتجعات −٣٠٠ · صافي ٥٠٠ · كاش اترد +١٠٠ · مدفوع ٣٠٠ · باقي ٣٠٠
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const route = process.argv[2];
const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://x.test/Warsha/#' + route, runScripts: 'outside-only', pretendToBeVisual: true });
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

const customer = { id: 'c1', workshopId: 'ws-main', name: 'عميل مرتجع', phone: '01000001111' };
const TOTAL = Number(process.env.TOTAL || 800);
const order = { id: 'o1', workshopId: 'ws-main', customerId: 'c1', customer: { name: customer.name }, date: '2026-12-01', status: 'done', total: TOTAL, itemsTotal: TOTAL, extrasTotal: 0, lines: [], units: [], areaM2: 1 };
const invoice = { id: 'i1', workshopId: 'ws-main', number: 1, orderId: 'o1', customerId: 'c1', customer: { name: customer.name }, date: '2026-12-01', total: TOTAL, itemsTotal: TOTAL, extrasTotal: 0, lines: [], extras: [], status: 'partial' };
const payment = { id: 'p1', workshopId: 'ws-main', invoiceId: 'i1', customerId: 'c1', orderId: 'o1', date: '2026-12-02', amount: Number(process.env.PAY || 300), method: 'cash' };
const ret1 = { id: 'r1', workshopId: 'ws-main', kind: 'sale', invoiceId: 'i1', orderId: 'o1', customerId: 'c1', date: '2026-12-03', amount: Number(process.env.RET_ACC != null ? process.env.RET_ACC : 200), refund: 'account' };
const ret2 = { id: 'r2', workshopId: 'ws-main', kind: 'sale', invoiceId: 'i1', orderId: 'o1', customerId: 'c1', date: '2026-12-04', amount: Number(process.env.RET_CASH != null ? process.env.RET_CASH : 100), refund: 'cash' };
await new Promise((res) => {
  const tx = db.transaction(['settings', 'workshops', 'customers', 'orders', 'invoices', 'payments', 'returns'], 'readwrite');
  tx.objectStore('settings').put({ key: 'main', value: seed });
  tx.objectStore('settings').put({ key: 'current', value: { workshopId: 'ws-main' } });
  tx.objectStore('workshops').put({ id: 'ws-main', name: 'ورشة الاختبار', phone: '01000000000', settings: seed });
  tx.objectStore('customers').put(customer);
  tx.objectStore('orders').put(order);
  tx.objectStore('invoices').put(invoice);
  tx.objectStore('payments').put(payment);
  tx.objectStore('returns').put(ret1);
  tx.objectStore('returns').put(ret2);
  tx.oncomplete = res; tx.onerror = res;
});
db.close();

w.eval(bundle);
let text = '';
for (let i = 0; i < 30; i++) {
  await new Promise((r) => setTimeout(r, 150));
  const v = w.document.querySelector('#view');
  text = (v ? v.textContent : '').replace(/\s+/g, ' ').trim();
  if (text.length > 60) break;
}
await new Promise((r) => setTimeout(r, 600));
const v = w.document.querySelector('#view');
text = (v ? v.textContent : '').replace(/\s+/g, ' ').trim();
const clean = text.replace(/[\u2066\u2069\u2068\u2067]/g, '');
console.log(JSON.stringify({ route, text: clean.slice(0, 700) }));
