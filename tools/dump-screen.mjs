import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const route = process.argv[2] || '#/settings/costs';
const html = readFileSync('/workspace/Warsha/index.html', 'utf8');
const dom = new JSDOM(html, { url: 'https://x.test/Warsha/' + route, runScripts: 'outside-only', pretendToBeVisual: true });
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
w.scrollTo = () => {};
const bundle = readFileSync('/tmp/test-bundle.js', 'utf8');
try { w.eval(bundle); } catch (e) { console.log('EVAL ERROR:', e.message); }
await new Promise((r) => setTimeout(r, 2600));
const v = w.document.querySelector('#view');
const text = (v ? v.textContent : '').replace(/\s+/g, ' ');
console.log('--- text len', text.length);
const ar = text.match(/[\u0660-\u0669]/g) || [];
const iso = text.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{2}-\d{2}-\d{4}\b/g) || [];
console.log('arabic-indic count', ar.length);
console.log('iso-like dates', JSON.stringify(iso.slice(0, 6)));
for (const m of text.match(/[^\n]{0,60}(?:\d{4}-\d{2}-\d{2}|\d{2}-\d{2}-\d{4})[^\n]{0,40}/g) || []) console.log('ISO ctx:', m);
for (const m of text.match(/[^\n]{0,40}[\u0660-\u0669][^\n]{0,40}/g) || []) console.log('AR ctx:', m);
