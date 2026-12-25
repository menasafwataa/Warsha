// نسخ محلية تلقائية: البرنامج بيحفظ نسخة كاملة من بيانات الورشة جوه الجهاز نفسه،
// ويحتفظ بآخر ٧ نسخ. دي حماية من غلطة في الشغل أو تراجع، مش بديل عن ملف على واتساب.
//
// ليه قاعدة IndexedDB مستقلة (sanaie-snapshots)؟ عشان ما نلمسش قاعدة البرنامج الأساسية
// ولا نرفّع نسختها — النسخ مالهاش علاقة بجداول الشغل، ولو حصلت مشكلة في التخزين
// بتاعها البرنامج بيكمل عادي (بترجع لنسخ في الذاكرة وبتقول للمستخدم).

export const SNAP_DB = 'sanaie-snapshots';
export const SNAP_STORE = 'snaps';
export const SNAP_KEEP = 7;

let dbPromise = null;
let memory = null;
let failed = false;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    let req;
    try { req = indexedDB.open(SNAP_DB, 1); } catch { failed = true; return resolve(null); }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SNAP_STORE)) {
        const st = db.createObjectStore(SNAP_STORE, { keyPath: 'id' });
        st.createIndex('at', 'at');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { failed = true; resolve(null); };
    req.onblocked = () => { failed = true; resolve(null); };
  });
  return dbPromise;
}

function mem() {
  if (!memory) memory = new Map();
  return memory;
}

/** نسخة جديدة. بترجّع {id, at, bytes} */
export async function saveSnapshot(payload, { at = new Date().toISOString(), kind = 'auto' } = {}) {
  const text = JSON.stringify(payload);
  const rec = { id: `snap-${Date.parse(at) || Date.now()}-${kind}`, at, kind, bytes: text.length, data: text };
  const db = await openDb();
  if (!db) { mem().set(rec.id, rec); await prune(); return { id: rec.id, at: rec.at, bytes: rec.bytes }; }
  await new Promise((resolve, reject) => {
    const tx = db.transaction(SNAP_STORE, 'readwrite');
    tx.objectStore(SNAP_STORE).put(rec);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  await prune();
  return { id: rec.id, at: rec.at, bytes: rec.bytes };
}

/** كل النسخ، الأحدث الأول. */
export async function listSnapshots() {
  const db = await openDb();
  let all = [];
  if (!db) all = [...mem().values()];
  else {
    all = await new Promise((resolve, reject) => {
      const tx = db.transaction(SNAP_STORE, 'readonly');
      const r = tx.objectStore(SNAP_STORE).getAll();
      r.onsuccess = () => resolve(r.result || []);
      r.onerror = () => reject(r.error);
    });
  }
  return all
    .map(({ data, ...rest }) => ({ ...rest, records: countRecords(data) }))
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

export async function latestSnapshot() {
  const all = await listSnapshots();
  return all[0] || null;
}

export async function getSnapshot(id) {
  const db = await openDb();
  const rec = db
    ? await new Promise((resolve, reject) => {
      const tx = db.transaction(SNAP_STORE, 'readonly');
      const r = tx.objectStore(SNAP_STORE).get(id);
      r.onsuccess = () => resolve(r.result || null);
      r.onerror = () => reject(r.error);
    })
    : mem().get(id) || null;
  if (!rec) return null;
  try { return JSON.parse(rec.data); } catch { return null; }
}

export async function deleteSnapshot(id) {
  const db = await openDb();
  if (!db) { mem().delete(id); return true; }
  await new Promise((resolve, reject) => {
    const tx = db.transaction(SNAP_STORE, 'readwrite');
    tx.objectStore(SNAP_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return true;
}

/** نسخة أمان قبل عملية بتمسح؟ (استرجاع/تصفير/ترقية) — دي مش نسخة عادية تتشال بالدور. */
export function isSafetyKind(kind) { return String(kind || '').startsWith('before-'); }

/** آخر SAFETY_KEEP نسخ أمان بتفضل مهما كتر عدد النسخ العادية. */
export const SAFETY_KEEP = 3;

/**
 * بيسيب آخر SNAP_KEEP نسخ **زائد** أحدث SAFETY_KEEP نسخة أمان.
 * قبل كده نسخة «قبل الاسترجاع» كانت بتتشال لوحدها بعد ٧ نسخ تلقائية — يعني الوعد
 * اللي على الشاشة بيروح لوحده بعد أسبوع، والمستخدم بيدوّر عليه بعد أسبوع مش بعد ساعة.
 */
export async function prune(keep = SNAP_KEEP) {
  const all = await listSnapshots();
  if (!all.length) return 0;
  const normal = all.filter((s) => !isSafetyKind(s.kind));
  const safety = all.filter((s) => isSafetyKind(s.kind));
  const keepIds = new Set([...normal.slice(0, keep), ...safety.slice(0, SAFETY_KEEP)].map((s) => s.id));
  let removed = 0;
  for (const s of all) {
    if (keepIds.has(s.id)) continue;
    await deleteSnapshot(s.id);
    removed += 1;
  }
  return removed;
}

function countRecords(text) {
  try {
    const o = JSON.parse(text);
    let n = 0;
    for (const list of Object.values(o.stores || {})) if (Array.isArray(list)) n += list.length;
    return n;
  } catch { return 0; }
}

/** عدد السجلات اللي جوه نسخة محفوظة (من غير ما نفك الـJSON كله في الشاشة). */
export function snapshotRecordCount(rec) {
  if (!rec) return 0;
  // listSnapshots بيرجّع العدّ جاهز في records (وبيشيل data)، وgetSnapshot بيرجّع الـdata.
  if (typeof rec.records === 'number') return rec.records;
  return typeof rec.data === 'string' ? countRecords(rec.data) : 0;
}

/** عدد السجلات اللي جوه بايلود لسه متعمل. */
export function payloadRecordCount(payload) {
  const stores = (payload && payload.stores) || {};
  let n = 0;
  for (const list of Object.values(stores)) if (Array.isArray(list)) n += list.length;
  return n;
}

/**
 * قرار النسخة التلقائية.
 * عيب حقيقي (١٩ ديسمبر): النسخة التلقائية كانت بتتحفظ أول ما الصفحة ترسم، ولو المخازن
 * لسه ما اتحمّلتش بتسجل نسخة فيها الإعدادات بس (٢ سجل). والاسترجاع استبدال كامل،
 * فاسترجاع النسخة دي بيمسح الشغل. هنا القرار بقى صريح: استنى التحميل، وما تحفظش
 * نسخة أصغر بكتير من اللي عندنا.
 */
export function autoSnapshotPlan({ loaded, localTotal = 0, latest = null, today = new Date() } = {}) {
  if (!loaded) return { action: 'wait', reason: 'loading' };
  if (!latest) return { action: 'take', reason: 'none' };
  const count = snapshotRecordCount(latest);
  if (localTotal > 0 && count * 2 < localTotal) return { action: 'take', reason: 'stale-empty' };
  if (needsAutoSnapshot(latest, today)) return { action: 'take', reason: 'new-day' };
  return { action: 'skip', reason: 'today' };
}

/** نسخة أصغر بكتير من اللي في الجهاز؟ ما تتحفظش. */
export function payloadTooSmall(localTotal, payloadTotal) {
  return Number(localTotal) >= 5 && Number(payloadTotal) * 2 < Number(localTotal);
}

/** كام يوم من آخر نسخة؟ (بالأيام الكاملة، والتاريخ المحلي) */
export function daysSince(iso, today = new Date()) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((b - a) / 86400000);
}

/** هل محتاجين نسخة تلقائية النهاردة؟ */
export function needsAutoSnapshot(latest, today = new Date()) {
  const n = daysSince(latest && latest.at, today);
  return n == null || n >= 1;
}

/** تحذير للمستخدم لو عدّت أيام كتير. */
export function backupWarning(latest, { days = 7, today = new Date() } = {}) {
  const n = daysSince(latest && latest.at, today);
  if (n == null) return { show: true, days: null, text: 'مفيش نسخة محفوظة لسه — اعمل نسخة دلوقتي.' };
  if (n >= days) return { show: true, days: n, text: `آخر نسخة كانت من ${n} يوم — اعمل نسخة النهاردة.` };
  return { show: false, days: n, text: '' };
}

export function storageFailed() { return failed; }
