// وصل التطبيق بالسيرفر: المزامنة طبقة زيادة فوق التطبيق الأوف لاين، مش شرط لتشغيله.
//
// القواعد اللي بنمشي عليها هنا:
//  ١) مفيش مزامنة = التطبيق زي ما هو بالحرف. كل حاجة هنا بتتلف في try/catch، ومفيش
//     شاشة بتستنى نت، ومفيش رسالة خطأ بتقفل الطريق.
//  ٢) أي تعديل بيتسجل محليًا الأول (IndexedDB) وبعدين يتزحزح للسحابة لما النت يبقى موجود.
//  ٣) عنوان السيرفر متسجل جوّه البرنامج، فالمستخدم بيكتب إيميله بس.
//  ٤) مستندات الفلوس مش بتتدمج: التعارض بيتحفظ والورشة تختار.

import * as db from './db.js';
import { createSync, fetchTransport } from './sync.js';
import { uid } from './model.js';

/** عنوان السيرفر الافتراضي — المستخدم مش محتاج يكتبه */
export const DEFAULT_SERVER = 'https://sanaie-sync.mena-warsha.workers.dev';

/** المخازن اللي بتتزامن، واسم النوع اللي بيروح للسيرفر */
export const SYNC_STORES = {
  customers: 'customer',
  orders: 'order',
  invoices: 'invoice',
  payments: 'payment',
  returns: 'return',
  purchases: 'purchase',
  expenses: 'expense',
  suppliers: 'supplier',
  deliveries: 'delivery'
};

const META = 'syncmeta';
const STORE_OF = Object.fromEntries(Object.entries(SYNC_STORES).map(([store, kind]) => [kind, store]));
// لما بنطبّق مستند جاي من السحابة على مخزن التطبيق، مينفعش يتسجل كتعديل محلي جديد
// وإلا هيرجع يترفع تاني في حلقة مالهاش آخر.
let applyingRemote = false;
let cfg = null;
let localStore = null;
let engine = null;
let running = false;
let lastResult = null;

export function syncConfigured() {
  return !!(cfg && cfg.token && cfg.server);
}

export function syncInfo() {
  return {
    configured: syncConfigured(),
    server: (cfg && cfg.server) || DEFAULT_SERVER,
    email: (cfg && cfg.email) || '',
    auto: !!(cfg && cfg.auto),
    lastSync: (cfg && cfg.lastSync) || null,
    lastError: (cfg && cfg.lastError) || null,
    pending: localStore ? localStore.pending().length : 0,
    conflicts: localStore ? localStore.conflicts.filter((c) => !c.resolved).length : 0,
    result: lastResult
  };
}

async function loadConfig() {
  const row = await db.get(META, 'config');
  cfg = (row && row.value) || { server: DEFAULT_SERVER, token: '', email: '', auto: true, lastSync: null, lastError: null };
  if (!cfg.server) cfg.server = DEFAULT_SERVER;
  return cfg;
}

async function saveConfig(patch = {}) {
  cfg = { ...(cfg || {}), ...patch };
  // مخزن syncmeta مفتاحه id (زي باقي المخازن)، مش key
  await db.put(META, { id: 'config', value: cfg });
  return cfg;
}

/** مخزن المزامنة على الجهاز: الذاكرة للسرعة، والقرص للأمان. */
function makeLocalStore({ ops = [], docs = [], conflicts = [], cursor = 0 } = {}) {
  const docMap = new Map(docs.map((d) => [d.id, d]));
  const opList = ops.slice();
  const conflictList = conflicts.slice();
  let cur = Number(cursor) || 0;
  const persist = (fn) => { Promise.resolve().then(fn).catch(() => {}); };
  return {
    docs: docMap,
    get ops() { return opList; },
    get conflicts() { return conflictList; },
    pending: () => opList.filter((o) => !o.sent),
    append: (op) => {
      opList.push(op);
      persist(() => db.put('syncops', op));
      return op;
    },
    markSent: (ids) => {
      for (const o of opList) {
        if (ids.includes(o.id)) { o.sent = true; persist(() => db.put('syncops', o)); }
      }
    },
    getDoc: (id) => docMap.get(id) || null,
    putDoc: (d) => {
      docMap.set(d.id, d);
      persist(() => db.put('syncdocs', d));
      // المهم: المستند بيتكتب في مخزن التطبيق نفسه، مش في مرآة المزامنة بس
      const store = STORE_OF[d.kind];
      if (store) {
        applyingRemote = true;
        persist(() => (d.deleted ? db.del(store, d.id) : db.put(store, d.doc))
          .catch(() => {})
          .then(() => { applyingRemote = false; }));
      }
      return d;
    },
    putConflict: (c) => {
      const rec = { id: uid('cf'), ...c };
      conflictList.push(rec);
      persist(() => db.put('syncconflicts', rec));
      return rec;
    },
    cursor: () => cur,
    setCursor: (n) => { cur = Number(n) || 0; persist(() => db.put(META, { id: 'cursor', value: cur })); },
    allOps: () => opList
  };
}

/** تجهيز المخزن والمحرك. بيتنادى مرة واحدة عند فتح التطبيق. */
export async function syncBoot() {
  if (engine) return engine;
  try {
    await loadConfig();
    const [ops, docs, conflicts, cursorRow] = await Promise.all([
      db.getAll('syncops').catch(() => []),
      db.getAll('syncdocs').catch(() => []),
      db.getAll('syncconflicts').catch(() => []),
      db.get(META, 'cursor').catch(() => null)
    ]);
    localStore = makeLocalStore({
      ops: (ops || []).filter((o) => o && o.id),
      docs: (docs || []).filter((d) => d && d.id),
      conflicts: (conflicts || []).filter((c) => c && c.id),
      cursor: (cursorRow && cursorRow.value) || 0
    });
    const transport = fetchTransport(() => (cfg && cfg.server) || DEFAULT_SERVER, () => (cfg && cfg.token) || '');
    engine = createSync({ device: deviceId(), store: localStore, transport });
  } catch (e) {
    engine = null;
  }
  return engine;
}

function deviceId() {
  try {
    let id = localStorage.getItem('sanaie-device');
    if (!id) { id = uid('dev'); localStorage.setItem('sanaie-device', id); }
    return id;
  } catch (e) { return 'dev-unknown'; }
}

/**
 * تسجيل تعديل محلي في سجل المزامنة. بيترمي في الطابور وبيتبعت بعدين،
 * فالشاشة مش بتستنى نت ولا بتفشل لو مفيش شبكة.
 */
export function noteLocalWrite(storeName, record, deleted = false) {
  const kind = SYNC_STORES[storeName];
  if (applyingRemote) return null;
  if (!kind || !engine || !record || !record.id) return null;
  try {
    return engine.enqueue({ kind, docId: record.id, doc: deleted ? null : record, deleted });
  } catch (e) { return null; }
}

/** أول مرة: كل اللي على الجهاز يترفع. */
export async function enqueueEverything() {
  if (!engine) return 0;
  let n = 0;
  for (const [storeName, kind] of Object.entries(SYNC_STORES)) {
    const rows = await db.getAll(storeName).catch(() => []);
    for (const rec of rows || []) {
      if (!rec || !rec.id) continue;
      try { engine.enqueue({ kind, docId: rec.id, doc: rec }); n += 1; } catch (e) { void e; }
    }
  }
  return n;
}

/** مزامنة واحدة: رفع اللي مستني، وسحب الجديد. بترجع نتيجة مفهومة للشاشة. */
export async function syncNow({ reason = 'manual' } = {}) {
  if (!engine || !syncConfigured() || running) return { skipped: true };
  running = true;
  let out = { ok: false };
  try {
    const res = await engine.sync();
    const offline = !!res.offline || !!engine.lastError();
    out = { ok: !offline, ...res, offline, error: engine.lastError() || null };
    await saveConfig({ lastSync: new Date().toISOString(), lastError: offline ? (engine.lastError() || 'offline') : null });
  } catch (e) {
    out = { ok: false, error: e.message || String(e) };
    await saveConfig({ lastError: out.error }).catch(() => {});
  }
  running = false;
  lastResult = { ...out, reason, at: new Date().toISOString() };
  return lastResult;
}

/** تسجيل الدخول: كود على الإيميل. بيرجع { ok, devCode? } */
export async function requestLoginCode(email) {
  const server = (cfg && cfg.server) || DEFAULT_SERVER;
  const res = await fetch(`${server}/api/auth/request-code`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email })
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || `HTTP ${res.status}`);
  return j;
}

export async function verifyLoginCode(email, code) {
  const server = (cfg && cfg.server) || DEFAULT_SERVER;
  const res = await fetch(`${server}/api/auth/verify`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, code })
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || `HTTP ${res.status}`);
  await saveConfig({ token: j.token, email: j.user ? j.user.email : email, auto: true, lastError: null });
  await syncBoot();
  return j;
}

/** إنشاء ورشة على السيرفر (لو الحساب جديد) وربط التوكن بالورشة. */
export async function createRemoteWorkshop(name) {
  const server = (cfg && cfg.server) || DEFAULT_SERVER;
  const res = await fetch(`${server}/api/workshops`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${(cfg && cfg.token) || ''}` },
    body: JSON.stringify({ name })
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || `HTTP ${res.status}`);
  if (j.token) await saveConfig({ token: j.token, workshopId: (j.workshop && j.workshop.id) || null });
  await syncBoot();
  return j;
}

export async function signOutSync() {
  await saveConfig({ token: '', auto: false, lastError: null });
  engine = null;
  return true;
}

export async function setAutoSync(on) {
  await saveConfig({ auto: !!on });
  return !!(cfg && cfg.auto);
}

export async function setServerUrl(url) {
  await saveConfig({ server: String(url || '').trim() || DEFAULT_SERVER });
  return cfg.server;
}

export function resolveConflict(index, choice) {
  if (!engine) return null;
  return engine.resolveConflict(index, choice);
}

export function conflictsList() {
  return localStore ? localStore.conflicts : [];
}

/** المزامنة التلقائية: بتشتغل بس لو مفعّلة ومفيش مزامنة شغالة. */
export function startAutoSync(intervalMs = 5 * 60 * 1000) {
  if (typeof window === 'undefined') return () => {};
  const tick = () => {
    if (!cfg || !cfg.auto || !syncConfigured()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    syncNow({ reason: 'auto' }).catch(() => {});
  };
  const id = setInterval(tick, intervalMs);
  window.addEventListener('online', tick);
  setTimeout(tick, 4000);
  return () => { clearInterval(id); window.removeEventListener('online', tick); };
}

/** نص الحالة اللي بيتعرض للمستخدم */
export function statusText(now = new Date()) {
  if (!syncConfigured()) return { key: 'off', label: 'مش مفعّل' };
  const info = syncInfo();
  if (info.lastError) return { key: 'offline', label: 'مش متصل', at: info.lastSync };
  if (!info.lastSync) return { key: 'waiting', label: 'مستني أول مزامنة' };
  return { key: 'ok', label: 'متزامن', at: info.lastSync };
}
