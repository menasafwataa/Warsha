// مسح شاشة واحدة: بيفتح التطبيق على المسار ده ويسجّل أي خطأ أو نص مكسور.
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const route = process.argv[2];
const lang = process.argv[3] || 'ar';
const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');

const errors = [];
const dom = new JSDOM(html, { url: 'https://x.test/Warsha/?demo=1#' + route, runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.addEventListener('error', (e) => errors.push('error: ' + (e.message || e.error)));
w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
w.HTMLCanvasElement.prototype.getContext = () => null;
w.scrollTo = () => {};
w.structuredClone = (v) => structuredClone(v);
Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: async () => ({}), getRegistrations: async () => [], ready: Promise.resolve({ controller: null }), addEventListener() {}, removeEventListener() {}, controller: null }, configurable: true });
const { IDBFactory, IDBKeyRange } = await import('fake-indexeddb');
w.indexedDB = new IDBFactory();
w.IDBKeyRange = IDBKeyRange;
try { Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true }); } catch (e) { void e; }
w.console.error = (...a) => errors.push('console.error: ' + a.map(String).join(' ').slice(0, 300));
w.console.warn = () => {};
if (lang === 'en') { try { w.localStorage.setItem('warsha.lang', 'en'); } catch (e) { void e; } }

const STORES = ['customers','orders','invoices','settings','workers','wages','attendance','expenses','workshops','maintenance','payments','suppliers','supplierMoves','deliveries','issues','offcuts','supplierPrices','returns','purchases','transfers','reconciliations','counts','adjustments','purchaseRequests','paintings','paintingReturns','accessoryDeliveries','accessoryIssues','accessoryAdjustments','quotes','measurements','rooms','designs','scans','remakes','media','gallery','warehouses','stockTransfers','syncops','syncdocs','syncconflicts','syncmeta'];
{
  const req = w.indexedDB.open('sanaie-alumetal', 17);
  await new Promise((res, rej) => {
    req.onupgradeneeded = () => { const db = req.result; for (const n of STORES) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n, { keyPath: n === 'settings' ? 'key' : 'id' }); };
    req.onsuccess = res; req.onerror = rej;
  });
  const db = req.result;
  const { cloneSettings, DEFAULT_SETTINGS } = await import('/workspace/Warsha/settings.js');
  const seed = cloneSettings(DEFAULT_SETTINGS);
  seed.lang = lang;
  seed.workshop = { ...(seed.workshop || {}), name: 'ورشة الاختبار', phone: '01000000000' };
  seed.workshopIdentityConfirmed = true;
  seed.profileChoicesConfirmed = true;
  const ws = { id: 'ws-main', name: 'ورشة الاختبار', phone: '01000000000', address: '', manager: '', taxId: '', crn: '', createdAt: new Date().toISOString(), settings: seed };
  await new Promise((res) => {
    const tx = db.transaction(['settings', 'workshops'], 'readwrite');
    tx.objectStore('settings').put({ key: 'main', value: seed });
    tx.objectStore('settings').put({ key: 'current', value: { workshopId: 'ws-main' } });
    tx.objectStore('workshops').put(ws);
    tx.oncomplete = res; tx.onerror = res;
  });
  try { db.close(); } catch (e) { void e; }
}

try { w.eval(bundle); } catch (e) { errors.push('eval: ' + e.message); }
let text = '';
for (let i = 0; i < 26; i++) {
  await new Promise((r) => setTimeout(r, 150));
  const v = w.document.querySelector('#view');
  text = (v ? v.textContent : '').replace(/\s+/g, ' ').trim();
  if (text.length > 120 && !/بيحمّل…|Loading…/.test(text)) break;
}
const title = (w.document.querySelector('#title') || {}).textContent || '';
const bad = ['undefined', 'NaN', '[object Object]', 'Infinity', 'null'];
const hits = bad.filter((b) => text.includes(b));
const ctx = hits.map((b) => { const i = text.indexOf(b); return text.slice(Math.max(0, i - 50), i + 60); });
let arCtx = [];
if (lang === 'en') {
  const out = new Set();
  const tw = w.document.createTreeWalker(w.document.querySelector('#view') || w.document.body, 4, null);
  let n; while ((n = tw.nextNode())) {
    const t = (n.nodeValue || '').trim();
    if (t && /[\u0600-\u06FF]/.test(t) && !/^[\d\s.,%·\-–—]+$/.test(t)) out.add(t.slice(0, 120));
  }
  arCtx = [...out];
}
const arLeft = lang === 'en' ? (text.match(/[\u0600-\u06FF]{2,}/g) || []).length : 0;
console.log(JSON.stringify({ route, lang, title, len: text.length, errors: [...new Set(errors)].slice(0, 4), hits, ctx, arLeft, arCtx, head: text.slice(0, 140) }));
process.exit(0);
