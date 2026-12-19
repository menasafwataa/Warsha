// التخزين على الجهاز نفسه: IndexedDB. مفيش سيرفر ومفيش نت — كل حاجة على الموبايل.
// لو المتصفح رافض التخزين (وضع خاص، مساحة مقفولة، متصفح قديم)، بنكمل في الذاكرة
// والتطبيق بيقول للمستخدم إن البيانات مش هتتحفظ — أحسن من إنه يعلّق أو يضيّع الشغل في صمت.
const DB_NAME = 'sanaie-alumetal';
// ١٤: مخازن المزامنة (سجل عمليات، نسخ المستندات، تعارضات، إعداداتها)
// ١٣: مخازن المستودعات والتحويل بينها
// ١٢: إضافة مخازن scans و remakes — من غير رفع الرقم الأجهزة القديمة بتفضل ناقصاها
// والتطبيق بيقف عند أول قراءة. أي مخزن جديد لازم يرفع الرقم معاه.
const VERSION = 17;
// media = صور الألوان وصور المعرض (Blob لوحده عشان النسخة الاحتياطية تفضل صغيرة)
// gallery = سطور معرض الأعمال (بيانات الصورة: العميل والتاريخ والمقاسات)
export const STORES = ['customers', 'orders', 'invoices', 'settings', 'workers', 'wages', 'attendance', 'expenses', 'workshops', 'maintenance', 'payments', 'suppliers', 'supplierMoves', 'deliveries', 'issues', 'offcuts', 'supplierPrices', 'returns', 'purchases', 'transfers', 'reconciliations', 'counts', 'adjustments', 'purchaseRequests', 'paintings', 'paintingReturns', 'accessoryDeliveries', 'accessoryIssues', 'accessoryAdjustments', 'quotes', 'measurements', 'rooms', 'designs', 'scans', 'remakes', 'media', 'gallery', 'warehouses', 'stockTransfers', 'syncops', 'syncdocs', 'syncconflicts', 'syncmeta'];

let dbPromise = null;
let memory = null;
let failReason = null;

export const isPersistent = () => !memory;
export const persistenceInfo = () => ({ persistent: !memory, reason: failReason });

function mem() {
  if (!memory) memory = Object.fromEntries([...STORES, 'media', 'syncops', 'syncdocs', 'syncconflicts', 'syncmeta'].map((n) => [n, new Map()]));
  return memory;
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout: ' + label)), ms))
  ]);
}

export function openDB() {
  if (dbPromise) return dbPromise;
  // ?nodb=1 = تشغيل في الذاكرة (للاختبار والمراجعة على بيئة مافيهاش تخزين)
  if (new URLSearchParams(location.search).has('nodb')) { failReason = 'nodb'; mem(); dbPromise = Promise.resolve(null); return dbPromise; }
  dbPromise = withTimeout(new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('no indexeddb')); return; }
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: name === 'settings' ? 'key' : 'id' });
        }
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      // تاب تاني محتاج يرفع نسخة القاعدة؟ نسيب الاتصال فورًا عشان مايعطّلوش.
      // من غير ده، جهاز فيه تاب قديم مفتوح بيفضل على النسخة القديمة للأبد.
      db.onversionchange = () => { try { db.close(); } catch (e) { void e; } dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('blocked'));
  // ٢٫٥ ثانية كانت قصيرة على موبايل بطيء أو قاعدة كبيرة: التطبيق كان بيقع في وضع الذاكرة
  // (مش بيحفظ) من غير سبب مفهوم. المهلة أطول، والسبب المسجل رسالة الخطأ مش اسمه.
  }), 8000, 'open').catch((e) => { failReason = (e && (e.message || e.name)) || 'unknown'; mem(); return null; });
  return dbPromise;
}

const keyOf = (store, value) => (store === 'settings' ? value.key : value.id);

async function run(store, mode, fn) {
  const db = await openDB();
  if (!db) {                       // تخزين مؤقت في الذاكرة
    const m = mem()[store];
    const r = fn({
      put: (v) => { m.set(keyOf(store, v), v); return v; },
      get: (k) => m.get(k),
      getAll: () => [...m.values()],
      delete: (k) => { m.delete(k); },
      clear: () => m.clear()
    });
    // في الذاكرة القيمة نفسها جوه __req (مش request)، فبنفكها على طول
    return r && Object.prototype.hasOwnProperty.call(r, '__req') ? r.__req : r;
  }
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    let result;
    try { result = fn(s); } catch (e) { notifyWriteError(store, e); reject(e); return; }
    t.oncomplete = () => resolve(result && result.__req ? result.__req.result : result);
    t.onerror = () => { notifyWriteError(store, t.error); reject(t.error); };
    t.onabort = () => { notifyWriteError(store, t.error); reject(t.error); };
  });
}

const reqOf = (req) => ({ __req: req });

// فشل الكتابة (مساحة خلصت / التخزين مقفول) لازم يبان للمستخدم بصوت عالي — مش يضيع في صمت
let writeErrorHook = null;
export function onWriteError(fn) { writeErrorHook = fn; }
function notifyWriteError(store, err) {
  try { if (writeErrorHook) writeErrorHook(store, err); } catch (e) { void e; }
}

// كل كتابة بتعدي من هنا: التطبيق بيسجّلها في سجل المزامنة (لو المزامنة مفعّلة)
let writeHook = null;
export function onWrite(fn) { writeHook = fn; }
// تاب تاني كتب في التخزين: التابات التانية بتعرف إن اللي في ذاكرتها بقى قديم.
// من غير الإشعار ده، تاب استرجع نسخة احتياطية وتاب تاني لسه بيعرض العملاء القدام
// وممكن يعمل أمر على عميل اتمسح.
// القناة بتتعمل عند أول كتابة (مش عند التحميل)، وunref في Node عشان مايمنعش الاختبارات
// من إنها تخلص — التخزين ده في المتصفح، والقناة وسيلة إشعار بس.
let writeChannel;
function writeChannelOf() {
  if (writeChannel !== undefined) return writeChannel;
  try {
    writeChannel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('warsha-data') : null;
    if (writeChannel && typeof writeChannel.unref === 'function') writeChannel.unref();
  } catch (e) { writeChannel = null; }
  return writeChannel;
}
function notifyWrite(store, value, deleted) {
  const ch = writeChannelOf();
  if (ch) {
    try { ch.postMessage({ store, id: (value && (value.id || value.key)) || null, at: Date.now() }); } catch (e) { void e; }
  }
  if (!writeHook) return;
  try { writeHook(store, value, deleted); } catch (e) { void e; }
}
export const put = (store, value, opts = {}) => run(store, 'readwrite', (s) => reqOf(s.put(value)))
  .then((r) => { if (opts.sync !== false) notifyWrite(store, value, false); return r; });
export const get = (store, key) => run(store, 'readonly', (s) => reqOf(s.get(key)));

/**
 * حفظ بدمج: بياخد الصف الحالي من القاعدة ويطبّق **التغييرات اللي المستخدم عملها بس**.
 * قبل كده كل شاشة كانت بتكتب السجل كله من نسختها، فتاب تاني فاتح من زمان كان
 * بيمسح تعديل تاب أول في السكوت (نفس العميل، نفس العنوان).
 * patch = {حقل: القيمة الجديدة} للحقول اللي اتغيّرت في الشاشة.
 */
export async function mergePut(store, key, base, patch = {}) {
  const fresh = await get(store, key);
  const merged = { ...(fresh || base || {}), ...patch, id: (fresh && fresh.id) || (base && base.id) || key };
  await put(store, merged);
  return merged;
}
export const getAll = (store) => run(store, 'readonly', (s) => reqOf(s.getAll()));
export const del = (store, key, opts = {}) => run(store, 'readwrite', (s) => reqOf(s.delete(key)))
  .then((r) => { if (opts.sync !== false) notifyWrite(store, { id: key }, true); return r; });
export const clearStore = (store) => run(store, 'readwrite', (s) => reqOf(s.clear()));

export async function loadSettings() {
  const row = await get('settings', 'main');
  return row ? row.value : null;
}
// الإعدادات كانت بتتحفظ في مكانين: settings/main ونسخة جوه سجل الورشة. الاتنين
// بيفترقوا (اللغة كانت بتقلب إنجليزي لأن نسخة الورشة فضلت قديمة)، فبعد كل حفظ
// بنبلّغ التطبيق يصلّح النسخة التانية — والطابع الزمني بيتكتب هنا عشان نقدر
// نعرف الأحدث لما نفتح.
let settingsMirror = null;
export function onSettingsSaved(fn) { settingsMirror = typeof fn === 'function' ? fn : null; }
export function saveSettings(value) {
  try { if (value && typeof value === 'object') value.savedAt = new Date().toISOString(); } catch (e) { void e; }
  const written = put('settings', { key: 'main', value });
  if (!settingsMirror) return written;
  return written.then(async (r) => {
    try { await settingsMirror(value); } catch (e) { void e; }
    return r;
  });
}

/** Confirm the exact preview against current local records, then write all documents together. */
export async function commitAssistantInvoice(orderId, decide) {
  const db = await openDB();
  if (!db) throw new Error('persistent-storage-required');
  const names = ['orders','invoices','payments','settings','customers','workshops'];
  const written=[];
  const result=await new Promise((resolve,reject)=>{
    const tx=db.transaction(names,'readwrite');
    const stores=Object.fromEntries(names.map(n=>[n,tx.objectStore(n)]));
    const order=stores.orders.get(orderId), invoices=stores.invoices.getAll(), counters=stores.settings.get('counters');
    let plan, failure;
    tx.oncomplete=()=>resolve(plan);
    tx.onabort=()=>reject(failure || tx.error || new Error('invoice-aborted'));
    const workspaces=stores.workshops.getAll(), customers=stores.customers.getAll();
    customers.onsuccess=()=>{
      try {
        plan=decide({order:order.result,invoices:invoices.result,counters:counters.result?.value || {},workspaces:workspaces.result,customers:customers.result});
        if (plan.status!=='save') return;
        const put=(name,value,add=false)=>{stores[name][add?'add':'put'](value);written.push([name,value]);};
        put('invoices',plan.invoice,true);
        if (plan.payment) put('payments',plan.payment,true);
        put('orders',{...order.result,invoiceId:plan.invoice.id});
        put('settings',{key:'counters',value:{...counters.result?.value,invoice:plan.invoice.number}});
      } catch (err) {failure=err;tx.abort();}
    };
  });
  for (const [name,value] of written) notifyWrite(name,value,false);
  return result;
}

// Backups deliberately exclude all sync credentials, ops, cursors and conflicts.
export const BACKUP_DATA_STORES=STORES.filter(n=>!n.startsWith('sync'));
export async function readBackupData(){
  const db=await openDB();
  if(!db)throw new Error('persistent-storage-required');
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(BACKUP_DATA_STORES,'readonly');
    const reqs=BACKUP_DATA_STORES.map(n=>[n,tx.objectStore(n).getAll()]);
    tx.oncomplete=()=>resolve(Object.fromEntries(reqs.map(([n,req])=>[n,req.result])));
    tx.onabort=()=>reject(tx.error || new Error('backup-aborted'));
  });
}
/**
 * كتابة نسخة احتياطية كاملة في معاملة واحدة.
 * replace: تفضّي المخزن قبل الكتابة (استرجاع = استبدال مش دمج — قبل كده السجلات
 * القديمة اللي مش في الملف كانت بتفضل موجودة جنب الجديدة).
 * skip: مخازن مش موجودة في الملف — بتتخطى زي ما هي بدل ما تتفضّي.
 */
export async function mergeBackupData(stores, { replace = true, skip = [] } = {}){
  const db=await openDB();
  if(!db)throw new Error('persistent-storage-required');
  const skipped=new Set(skip||[]);
  await new Promise((resolve,reject)=>{
    const tx=db.transaction(BACKUP_DATA_STORES,'readwrite');
    let failure;
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(failure || tx.error || new Error('restore-aborted'));
    try {
      for(const name of BACKUP_DATA_STORES){
        if(skipped.has(name))continue;
        const st=tx.objectStore(name);
        if(replace)st.clear();
        for(const item of (stores[name]||[])) st.put(item);
      }
    }catch(e){failure=e;tx.abort();}
  });
}

/** استرجاع كامل: معاملة واحدة، والمخازن الناقصة في الملف بتفضل زي ما هي. */
export const replaceBackupData = (stores, opts = {}) => mergeBackupData(stores, { replace: true, ...opts });

/** Recheck prior credits under the same transaction that records the new credit. */
export async function commitSaleReturn(id, build){
  const db=await openDB();
  if(!db)throw new Error('persistent-storage-required');
  const record=await new Promise((resolve,reject)=>{
    const tx=db.transaction(['invoices','returns'],'readwrite');
    const store=tx.objectStore('returns'), inv=tx.objectStore('invoices').get(id), prior=store.getAll();
    let result,failure;
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(failure||tx.error||new Error('return-aborted'));
    prior.onsuccess=()=>{
      try{result=build(inv.result,prior.result);if(result?.id)store.add(result);}catch(e){failure=e;tx.abort();}
    };
  });
  if(record?.id)notifyWrite('returns',record,false);
  return record;
}
