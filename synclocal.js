// وصل التطبيق بالسيرفر: المزامنة طبقة زيادة فوق التطبيق الأوف لاين، مش شرط لتشغيله.
//
// القواعد اللي بنمشي عليها هنا:
//  ١) مفيش مزامنة = التطبيق زي ما هو بالحرف. كل حاجة هنا بتتلف في try/catch، ومفيش
//     شاشة بتستنى نت، ومفيش رسالة خطأ بتقفل الطريق.
//  ٢) أي تعديل بيتسجل محليًا الأول (IndexedDB) وبعدين يتزحزح للسحابة لما النت يبقى موجود.
//  ٣) عنوان السيرفر متسجل جوّه البرنامج، فالمستخدم بيلصق كود ربط الجهاز.
//  ٤) مستندات الفلوس مش بتتدمج: التعارض بيتحفظ والورشة تختار.

import * as db from './db.js';
import { OFFLINE_ONLY } from './offline-mode.js';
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
  deliveries: 'delivery',
  // المخزون: من غيرهم الجهاز التاني بيشوف التوريد من غير أي صرف
  issues: 'issue',
  offcuts: 'offcut',
  counts: 'count',
  adjustments: 'adjustment',
  stockTransfers: 'stockTransfer',
  warehouses: 'warehouse',
  // الموردين والفلوس
  supplierMoves: 'supplierMove',
  transfers: 'transfer',
  reconciliations: 'reconciliation',
  supplierPrices: 'supplierPrice',
  purchaseRequests: 'purchaseRequest',
  // الصنايعية والمرتبات
  workers: 'worker',
  wages: 'wage',
  attendance: 'attendance',
  // الإكسسوار والدهان والتصميمات
  accessoryDeliveries: 'accessoryDelivery',
  accessoryIssues: 'accessoryIssue',
  accessoryAdjustments: 'accessoryAdjustment',
  paintings: 'painting',
  paintingReturns: 'paintingReturn',
  designs: 'design',
  rooms: 'room',
  measurements: 'measurement',
  quotes: 'quote'
};

const META = 'syncmeta';
// كل نوع لازم يقابل مخزن واحد: التكرار بيكتب المستند الجاي في مخزن غلط (الصرف مكان التحويل).
{
  const seen = new Map();
  for (const [store, kind] of Object.entries(SYNC_STORES)) {
    if (seen.has(kind)) throw new Error(`نوع مزامنة مكرر: ${kind} (${seen.get(kind)} / ${store})`);
    seen.set(kind, store);
  }
}
const STORE_OF = Object.fromEntries(Object.entries(SYNC_STORES).map(([store, kind]) => [kind, store]));
// لما بنطبّق مستند جاي من السحابة على مخزن التطبيق، مينفعش يتسجل كتعديل محلي جديد
// وإلا هيرجع يترفع تاني في حلقة مالهاش آخر.
let cfg = null;
let localStore = null;
let engine = null;
let running = false;
let lastResult = null;

export function syncConfigured() {
  if (OFFLINE_ONLY) return false;
  return !!(cfg?.auth === 'device' && /^dv_[A-Za-z0-9_-]{43}$/.test(cfg.token || '') && cfg.workshopId && cfg.localWorkshopId);
}

export function syncInfo() {
  return {
    configured: syncConfigured(),
    server: (cfg && cfg.server) || DEFAULT_SERVER,
    workshopName: cfg?.workshopName || '',
    deviceId: cfg?.deviceId || '',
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
  cfg.server = DEFAULT_SERVER;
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
  let writes = Promise.resolve();
  const persist = fn => { writes = writes.then(fn); writes.catch(() => {}); };
  const flush = () => writes;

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
    putDoc: (d, { remote = false } = {}) => {
      docMap.set(d.id, d);
      persist(() => db.put('syncdocs', d));
      // المهم: المستند بيتكتب في مخزن التطبيق نفسه، مش في مرآة المزامنة بس
      const store = STORE_OF[d.kind];
      if (remote && store) {
        persist(async () => {
          const existing = await db.get(store,d.id);
          if (existing && (existing.workshopId || 'ws-main') !== cfg.localWorkshopId) throw new Error('local-workshop-collision');
          if (d.deleted) await db.del(store,d.id,{sync:false});
          else await db.put(store,{...d.doc,id:d.id,workshopId:cfg.localWorkshopId},{sync:false});
        });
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
    allOps: () => opList,
    flush
  };
}

/** تجهيز المخزن والمحرك. بيتنادى مرة واحدة عند فتح التطبيق. */
export async function syncBoot() {
  if (OFFLINE_ONLY) return null; // وضع أوفلاين: مفيش محرك مزامنة ولا أي نداء شبكة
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
    const transport = fetchTransport(DEFAULT_SERVER, () => syncConfigured() ? cfg.token : '');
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
  if (!kind || !syncConfigured() || !engine || !record?.id) return null;
  if (deleted ? !localStore.getDoc(record.id) : (record.workshopId || 'ws-main') !== cfg.localWorkshopId) return null;
  try {
    return engine.enqueue({ kind, docId: record.id, doc: deleted ? null : record, deleted });
  } catch (e) { return null; }
}

/** أول مرة: بنجهّز مستندات الورشة اللي المستخدم اختارها بس. */
export async function enqueueEverything() {
  if (!engine || !syncConfigured()) return 0;
  let n = 0;
  for (const [storeName, kind] of Object.entries(SYNC_STORES)) {
    const rows = await db.getAll(storeName).catch(() => []);
    for (const rec of rows || []) {
      if (!rec?.id || (rec.workshopId || 'ws-main') !== cfg.localWorkshopId || localStore.getDoc(rec.id)) continue;
      try { engine.enqueue({ kind, docId: rec.id, doc: rec }); n += 1; } catch (e) { void e; }
    }
  }
  return n;
}

/** مزامنة واحدة: رفع اللي مستني، وسحب الجديد. بترجع نتيجة مفهومة للشاشة. */
export async function syncNow({ reason = 'manual' } = {}) {
  if (OFFLINE_ONLY) return { skipped: true, reason: 'offline-only' };
  if (!engine || !syncConfigured() || running) return { skipped: true };
  running = true;
  let out = { ok: false };
  try {
    await localStore.flush();
    const res = await engine.sync();
    await localStore.flush();
    const offline = !!res.offline || !!engine.lastError();
    out = { ok: !offline, ...res, offline, error: engine.lastError() || null };
    await saveConfig({ ...(offline ? {} : {lastSync:new Date().toISOString()}), lastError: offline ? (res.error || engine.lastError() || 'offline') : null });
  } catch (e) {
    out = { ok: false, error: e.message || String(e) };
    await saveConfig({ lastError: out.error }).catch(() => {});
  }
  running = false;
  lastResult = { ...out, reason, at: new Date().toISOString() };
  return lastResult;
}

const firstCode = /^pk_[A-Za-z0-9_-]{32}$/;
async function deviceCall(path, data, token = '') {
  const req = await fetch(DEFAULT_SERVER + path, {
    method: data ? 'POST' : 'GET', redirect: 'error', cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    headers: { ...(data ? {'content-type':'application/json'} : {}), ...(token ? {authorization:`Bearer ${token}`} : {}) },
    ...(data ? {body: JSON.stringify(data)} : {})
  });
  if (!req.ok) throw new Error(req.status === 401 ? 'pair-denied' : 'pair-network');
  return req.json();
}
/**
 * النسخة السحابية المشفّرة (R2 على سيرفر الورشة).
 * الملف بيتبعت مشفّر بالباسورد بتاع الورشة، فالسيرفر مش شايف أي بيانات — بس بايتات مشفّرة.
 * الدوال بتاخد عنوان السيرفر والتوكن صريحين عشان تتختبر من غير شاشة، ولو مش متبعتين
 * بتستخدم إعداد المزامنة المحفوظ على الجهاز.
 */
const cloudTarget = (opts = {}) => ({
  server: String(opts.server || (cfg && cfg.server) || DEFAULT_SERVER).replace(/\/$/, ''),
  token: String(opts.token || (cfg && cfg.token) || '')
});

/** رفع نسخة مشفّرة. بيرجع { id, bytes, at } أو بيرمي خطأ برسالة مفهومة. */
export async function cloudSnapshotUpload(bytes, opts = {}) {
  const { server, token } = cloudTarget(opts);
  if (!token) throw new Error('المزامنة مش مربوطة على الجهاز ده');
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const res = await fetch(server + '/api/snapshots', {
    method: 'POST', body: buf, redirect: 'error', cache: 'no-store',
    signal: AbortSignal.timeout(30000),
    headers: { 'content-type': 'application/octet-stream', authorization: `Bearer ${token}` }
  });
  if (res.status === 401 || res.status === 403) throw new Error('السيرفر رفض النسخة — راجع ربط الجهاز');
  if (!res.ok) throw new Error(`السيرفر مش متاح (${res.status})`);
  return res.json();
}

/** قايمة النسخ السحابية: [{ id, bytes, created_at }] الأحدث الأول. */
export async function cloudSnapshotList(opts = {}) {
  const { server, token } = cloudTarget(opts);
  if (!token) throw new Error('المزامنة مش مربوطة على الجهاز ده');
  const res = await fetch(server + '/api/snapshots', {
    method: 'GET', redirect: 'error', cache: 'no-store',
    signal: AbortSignal.timeout(15000),
    headers: { authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`السيرفر مش متاح (${res.status})`);
  const j = await res.json();
  return Array.isArray(j.snapshots) ? j.snapshots : [];
}

/** تنزيل نسخة سحابية كبايتات (لسه مشفّرة — الباسورد بيفتحها في التطبيق). */
export async function cloudSnapshotGet(id, opts = {}) {
  const { server, token } = cloudTarget(opts);
  if (!token) throw new Error('المزامنة مش مربوطة على الجهاز ده');
  const res = await fetch(server + '/api/snapshots/' + encodeURIComponent(String(id)), {
    method: 'GET', redirect: 'error', cache: 'no-store',
    signal: AbortSignal.timeout(30000),
    headers: { authorization: `Bearer ${token}` }
  });
  if (res.status === 404) throw new Error('النسخة مش موجودة على السيرفر');
  if (!res.ok) throw new Error(`السيرفر مش متاح (${res.status})`);
  return new Uint8Array(await res.arrayBuffer());
}

/**
 * تفعيل أول موبايل بكود لمرة واحدة (`ac_…`) — بيعمل الورشة على السيرفر ويدّي
 * الجهاز اعتماد مالك. الكود بيتحرق بعد أول استخدام، وأي موبايل تاني بياخد
 * كود ربط من شاشة المالك بعد كده.
 */
export async function activateDevice(code, label, localWorkshopId) {
  if (OFFLINE_ONLY) throw new Error('offline-only'); // مفيش تفعيل ولا مسح لبيانات مزامنة قديمة
  await syncBoot();
  if (!db.isPersistent() || !/^ac_[A-Za-z0-9_-]{32}$/.test(code) || !localWorkshopId || !engine) throw new Error('activate-denied');
  if (syncConfigured() || running) throw new Error('pair-existing');
  const j = await deviceCall('/api/activate', { code, label });
  if (!/^dv_[A-Za-z0-9_-]{43}$/.test(j.token || '') || typeof j.workshop?.id !== 'string' || !j.deviceId) throw new Error('activate-denied');
  await saveConfig({ auth:'device', token:j.token, deviceId:j.deviceId, workshopId:j.workshop.id,
    localWorkshopId, workshopName:j.workshop.name, auto:true, lastSync:null, lastError:null, seeded:true });
  engine = null;
  await syncBoot();
  await enqueueEverything();
  await localStore.flush();
  return j;
}

export async function pairDevice(code, label, localWorkshopId) {
  if (OFFLINE_ONLY) throw new Error('offline-only');
  await syncBoot();
  if (!db.isPersistent() || !firstCode.test(code) || !localWorkshopId || !engine) throw new Error('pair-denied');
  if (syncConfigured() || (cfg?.localWorkshopId && cfg.localWorkshopId !== localWorkshopId) || running) throw new Error('pair-existing');
  const j = await deviceCall('/api/devices/pair', { code, label });
  if (!/^dv_[A-Za-z0-9_-]{43}$/.test(j.token || '') || typeof j.workshop?.id !== 'string' || !j.deviceId) throw new Error('pair-denied');
  const resume = cfg?.auth === 'device' && cfg.workshopId === j.workshop.id;
  if (cfg?.auth === 'device' && cfg.workshopId && !resume) {
    await deviceCall('/api/devices/revoke', {deviceId:j.deviceId}, j.token).catch(() => {});
    throw new Error('pair-existing');
  }
  try {
    if (!resume) await Promise.all(['syncdocs','syncops','syncconflicts'].map(store => db.clearStore(store)));
    if (!resume) await db.put(META,{id:'cursor',value:0});
    await saveConfig({ auth:'device', token:j.token, deviceId:j.deviceId, workshopId:j.workshop.id,
      localWorkshopId, workshopName:j.workshop.name, auto:false, lastSync:null, lastError:null, seeded:false });
    engine = null;
    await syncBoot();
    await enqueueEverything();
    await localStore.flush();
    await saveConfig({auto:true,seeded:true});
  } catch (error) {
    // Keep local records, and no auto upload after a failed local setup.
    if (syncConfigured()) await saveConfig({auto:false,lastError:'local-setup'}).catch(() => {});
    throw error;
  }
  return j;
}
export const createPairing = () => deviceCall('/api/devices/pairings', {}, syncConfigured() ? cfg.token : '');
export const remoteDevices = () => deviceCall('/api/devices',null,syncConfigured()?cfg.token:'');
export const revokeDevice = deviceId => deviceCall('/api/devices/revoke',{deviceId},syncConfigured()?cfg.token:'');

export async function signOutSync() {
  if (!syncConfigured()) return false;
  await revokeDevice(cfg.deviceId);
  await saveConfig({ token:'', auto:false, lastError:null });
  engine = null;
  return true;
}

export async function setAutoSync(on) {
  await saveConfig({ auto: !!on });
  return !!(cfg && cfg.auto);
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
  if (OFFLINE_ONLY) return () => {};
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
