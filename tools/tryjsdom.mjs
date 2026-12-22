import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const html = readFileSync('/workspace/Warsha/index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://x.test/Warsha/#/settings/costs', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
w.HTMLCanvasElement.prototype.getContext = () => null;
Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: async () => ({}), getRegistrations: async () => [], ready: Promise.resolve({ controller: null }), addEventListener() {}, removeEventListener() {}, controller: null }, configurable: true });
const { indexedDB, IDBKeyRange } = await import('fake-indexeddb');
w.indexedDB = indexedDB;
w.IDBKeyRange = IDBKeyRange;
w.structuredClone = (v) => structuredClone(v);
try { Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true }); } catch (e) { void e; }
const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
try { w.eval(bundle); } catch (e) { console.log('EVAL ERROR:', e.message); }
await new Promise((r) => setTimeout(r, 2000));
const v = w.document.querySelector('#view');
console.log('view exists', !!v, 'len', v ? v.textContent.trim().length : 0);
console.log((v ? v.textContent : '').slice(0, 240).replace(/\s+/g, ' '));
