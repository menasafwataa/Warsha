// نسخة احتياطية واسترجاع: كل بيانات الورشة في ملف واحد على الموبايل.
// تغيير الموبايل أو مسح التخزين مش بيضيّع الشغل: يتنزّل ملف، ويتفتح على الجهاز الجديد.
//
// الملف JSON عادي، ومكتوب فيه رقم النسخة والتاريخ، والاسترجاع بيرفض أي ملف مش
// من البرنامج أو ناقص، وبيسأل قبل ما يمسح اللي موجود.

export const BACKUP_VERSION = 2;

// كل ستورز الورشة ما عدا الستورز المشتقة من التزامن (sync*) — اللي بتتبني تاني من السيرفر.
// القائمة دي هي اللي بتتحفظ في النسخة اليومية، فأي ستور جديد لازم يتضاف هنا (tests/restore-full.mjs بيحرس ده).
export const BACKUP_STORES = [
  'customers', 'orders', 'invoices', 'settings', 'workers', 'wages',
  'attendance', 'expenses', 'workshops', 'maintenance', 'payments', 'suppliers', 'supplierMoves',
  'deliveries', 'issues', 'offcuts', 'supplierPrices', 'returns', 'purchases', 'transfers',
  'reconciliations', 'counts', 'adjustments', 'purchaseRequests', 'paintings', 'paintingReturns',
  'quotes', 'measurements', 'rooms', 'designs', 'scans', 'remakes', 'media', 'gallery',
  'warehouses', 'stockTransfers',
  'accessoryDeliveries', 'accessoryIssues', 'accessoryAdjustments'
];

/** أسماء عربية للعرض في ملخص النسخة والاسترجاع. */
export const BACKUP_STORE_NAMES = {
  customers: 'عميل', orders: 'أمر شغل', invoices: 'فاتورة', workers: 'صنايعي',
  wages: 'أجر', attendance: 'حضور', expenses: 'مصروف', maintenance: 'صيانة',
  payments: 'تحصيل', suppliers: 'مورد', supplierMoves: 'حركة مورد', workshops: 'ورشة',
  settings: 'إعداد', deliveries: 'استلام', issues: 'مشكلة', offcuts: 'فضلة',
  supplierPrices: 'سعر مورد', returns: 'مرتجع', purchases: 'مشتريات', transfers: 'تحويل',
  reconciliations: 'مطابقة', counts: 'جرد', adjustments: 'تسوية', purchaseRequests: 'طلب شراء',
  paintings: 'دهان', paintingReturns: 'مرتجع دهان', quotes: 'عرض سعر', measurements: 'مقايسة',
  rooms: 'مسقط', designs: 'تصميم', scans: 'سكان', remakes: 'إعادة عمل', media: 'صورة',
  gallery: 'معرض', warehouses: 'مخزن', stockTransfers: 'تحويل مخزن',
  accessoryDeliveries: 'استلام إكسسوار', accessoryIssues: 'صرف إكسسوار', accessoryAdjustments: 'تسوية إكسسوار'
};

/** بيعمل ملف النسخة من اللي في الذاكرة. الصور بتفضل Blob هنا، والتحويل لملف في encodeBackupFile. */
export function makeBackup(data = {}, meta = {}) {
  const stores = {};
  for (const name of BACKUP_STORES) stores[name] = Array.isArray(data[name]) ? data[name] : [];
  // صفوف الإعدادات الحساسة مش بتطلع في النسخة (نفس اللي بيتعمل في النسخة المشفّرة)
  stores.settings = stores.settings.filter((r) => allowedBackupSetting(r?.key));
  return {
    app: 'sanaie-alumetal',
    version: BACKUP_VERSION,
    exportedAt: meta.exportedAt || new Date().toISOString(),
    workshop: meta.workshop || '',
    settings: data.settings || null,
    counters: data.counters || null,
    stores
  };
}

// الصور بتتكتب base64 في الملف — أي Blob في أي ستور بيتحوّل، ومفيش Blob بيطلع كائن فاضي
const B64 = '__b64', BLOB_MIME = '__mime';
// حد لحجم الصور في الملف العادي: اللي يعدّه بيتعد ويتقال، مش بيتكتب فاضي
export const PHOTO_BUDGET_BYTES = 40 * 1024 * 1024;

function bytesToBase64(bytes) {
  let str = '';
  for (let i = 0; i < bytes.length; i += 8192) str += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(str);
}
function base64ToBytes(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function encodeDeep(v, budget) {
  if (typeof Blob !== 'undefined' && v instanceof Blob) {
    if (budget && v.size > budget.left) { budget.skipped += 1; return undefined; }
    if (budget) budget.left -= v.size;
    const bytes = new Uint8Array(await v.arrayBuffer());
    return { [B64]: bytesToBase64(bytes), [BLOB_MIME]: v.type || '' };
  }
  if (Array.isArray(v)) {
    const out = [];
    for (const item of v) { const e = await encodeDeep(item, budget); if (e !== undefined) out.push(e); }
    return out;
  }
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const out = {};
    for (const [k, val] of Object.entries(v)) { const e = await encodeDeep(val, budget); if (e !== undefined) out[k] = e; }
    return out;
  }
  return v;
}

function decodeDeep(v) {
  if (Array.isArray(v)) return v.map(decodeDeep);
  if (v && typeof v === 'object') {
    if (typeof v[B64] === 'string') {
      try { return new Blob([base64ToBytes(v[B64])], { type: v[BLOB_MIME] || '' }); } catch { return undefined; }
    }
    const out = {};
    for (const [k, val] of Object.entries(v)) { const d = decodeDeep(val); if (d !== undefined) out[k] = d; }
    return out;
  }
  return v;
}

/** بتحوّل النسخة لملف JSON آمن: الصور base64، واللي عدّى الحد بيتعد. */
export async function encodeBackupFile(payload) {
  const budget = { left: PHOTO_BUDGET_BYTES, skipped: 0 };
  const stores = await encodeDeep(payload.stores || {}, budget);
  return { ...payload, version: Math.max(BACKUP_VERSION, Number(payload.version) || 0), stores, skippedPhotos: budget.skipped };
}

/**
 * ملف النسخة على أجزاء: بدل سلسلة واحدة كبيرة لكل الملف (JSON.stringify للحمولة كلها)،
 * بنعمل Blob من أجزاء — كل مخزن جزء، وكل صف في مخزن الصور جزء لوحده.
 * السبب: على ١٠٠٠ أمر + صور، السلسلة الواحدة كانت بتتقاس مرتين في الذاكرة
 * (السلسلة + النسخة اللي بتتحوّل لـBlob) وقد تعلّق التاب على الموبايل.
 * الناتج بايت-بايت زي JSON.stringify(payload) — ده متأكَّد في الاختبار.
 */
export function backupBlobParts(payload = {}) {
  const parts = ['{'];
  const keys = Object.keys(payload);
  keys.forEach((k, i) => {
    const comma = i === keys.length - 1 ? '' : ',';
    const v = payload[k];
    if (k === 'stores' && v && typeof v === 'object' && !Array.isArray(v)) {
      const names = Object.keys(v);
      parts.push('"stores":{');
      names.forEach((n, j) => {
        const rows = Array.isArray(v[n]) ? v[n] : [];
        parts.push(JSON.stringify(n) + ':[', );
        rows.forEach((row, x) => {
          if (x) parts.push(',');
          parts.push(JSON.stringify(row));
        });
        parts.push(']' + (j === names.length - 1 ? '' : ','));
      });
      parts.push('}' + comma);
      return;
    }
    parts.push(JSON.stringify(k) + ':' + JSON.stringify(v) + comma);
  });
  parts.push('}');
  return parts;
}

/** نفس الأجزاء كـBlob جاهز للتنزيل. */
export function backupBlob(payload = {}) {
  return new Blob(backupBlobParts(payload), { type: 'application/json' });
}

/** بترجّع الصور Blob تاني قبل ما تتكتب في البرنامج (ملفات النسخة القديمة بتعدّ زي ما هي). */
export function decodeBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  return { ...payload, stores: decodeDeep(payload.stores || {}) };
}

/** الستورز اللي مش موجودة في الملف — ملفات النسخة القديمة (١٤ ستور) بتنقص ستورز كتير. */
export function backupMissingStores(obj) {
  const stores = obj?.stores || {};
  return BACKUP_STORES.filter((n) => !Array.isArray(stores[n]));
}

/** فحص ملف قبل الاسترجاع. بيرجع {ok, error, counts}. */
export function checkBackup(obj) {
  if (!obj || typeof obj !== 'object') return { ok: false, error: 'الملف مش مقروء' };
  if (obj.app !== 'sanaie-alumetal') return { ok: false, error: 'الملف ده مش نسخة من البرنامج' };
  if (!(obj.version >= 1)) return { ok: false, error: 'نسخة الملف غير معروفة' };
  if (!obj.stores || typeof obj.stores !== 'object') return { ok: false, error: 'الملف ناقص البيانات' };
  const counts = {};
  let total = 0;
  for (const name of BACKUP_STORES) {
    const list = Array.isArray(obj.stores[name]) ? obj.stores[name] : [];
    counts[name] = list.length;
    total += list.length;
  }
  if (!total) return { ok: false, error: 'الملف فاضي — مفيش أي بيانات جواه' };
  return { ok: true, counts, total, exportedAt: obj.exportedAt || '' };
}

/** وصف قصير للعرض قبل الاسترجاع. */
export function backupSummary(obj) {
  const c = checkBackup(obj);
  if (!c.ok) return c.error;
  const parts = [];
  for (const [k, v] of Object.entries(c.counts)) if (v) parts.push(`${v} ${BACKUP_STORE_NAMES[k] || 'سجل'}`);
  return `${parts.join(' · ')} — اتصدّرت ${c.exportedAt.slice(0, 10)}`;
}

/**
 * اسم ملف النسخة — **لاتيني آمن دايمًا**.
 * الاسم العربي كان بينزل من غير امتداد على بعض الأجهزة/المتصفحات (Chrome بيحوّل
 * الاسم لـ`download`)، والملف اللي مالوش .json مش بيتشاف في مربع الاسترجاع.
 * الاسم العربي بيفضل في الشاشة، والملف اللي بينزل بالإنجليزي.
 */
export function backupFileName(workshop, date = new Date()) {
  const p2 = (n) => String(n).padStart(2, '0');
  const d = `${date.getFullYear()}-${p2(date.getMonth() + 1)}-${p2(date.getDate())}`;
  // الوقت كمان: عشان يعرف يختار الملف الصح من بين كذا نسخة على الموبايل
  const hm = `${p2(date.getHours())}${p2(date.getMinutes())}`;
  // جزء من اسم الورشة لو كان لاتيني؛ الاسم العربي ما يدخلش في اسم الملف خالص
  const slug = String(workshop || '').normalize('NFKD').replace(/[^\x20-\x7E]/g, '').replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).toLowerCase();
  return `warsha-backup-${slug ? slug + '-' : ''}${d}-${hm}.json`;
}

const SECURE_VERSION=1;
const HEADER=new TextEncoder().encode('WARSHA-BACKUP\x01');
const ROUNDS=600000;
export const ENCRYPTED_BACKUP_LIMIT=160*1024*1024;
const asBytes=arr=>arr instanceof Uint8Array?arr:new Uint8Array(arr);
const prefix=(bytes)=>HEADER.every((n,i)=>bytes[i]===n);
export const isEncryptedBackup=buffer=>prefix(asBytes(buffer));
async function backupKey(password,salt,usage){
  if (!globalThis.crypto?.subtle || typeof password!=='string' || !password || password.length>1024) throw new Error('password');
  const source=new TextEncoder().encode(password);
  try {
    const material=await crypto.subtle.importKey('raw',source,'PBKDF2',false,['deriveKey']);
    return await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ROUNDS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,[usage]);
  } finally {source.fill(0);}
}
export async function encryptBackup(payload,password){
  if(typeof password!=='string' || [...password].length<12) throw new Error('short-password');
  const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  const data=new TextEncoder().encode(JSON.stringify(payload));
  if (data.byteLength>ENCRYPTED_BACKUP_LIMIT-64) throw new Error('backup-size');
  try {
    const key=await backupKey(password,salt,'encrypt');
    const crypt=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:HEADER},key,data));
    const bytes=new Uint8Array(HEADER.length+28+crypt.length);
    bytes.set(HEADER);bytes.set(salt,HEADER.length);bytes.set(iv,HEADER.length+16);bytes.set(crypt,HEADER.length+28);
    return bytes;
  } finally {data.fill(0);}
}
export async function decryptBackup(buffer,password){
  const bytes=asBytes(buffer),offset=HEADER.length,n=offset+28;
  // التفرقة بين «مش ملف نسخة» و«إصدار تاني» — قبل كده الاتنين كانوا بيطلعوا «كلمة السر غلط»
  if (SECURE_VERSION!==1) throw new Error('backup-version');
  if (!prefix(bytes)) throw new Error('backup-notfile');
  if (bytes.length<n+16 || bytes.length>ENCRYPTED_BACKUP_LIMIT) throw new Error('backup-format');
  const iv=bytes.subarray(offset+16,n),key=await backupKey(password,bytes.subarray(offset,offset+16),'decrypt');
  const clear=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:HEADER},key,bytes.subarray(n)));
  try {return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(clear));} finally {clear.fill(0);}
}

/**
 * نوع الخطأ: كلمة سر غلط / ملف تالف أو ناقص / إصدار مش متوافق.
 * AES-GCM بترمي OperationError لما المفتاح يبقى غلط، والقراءة بتفشل لو الملف متلاعب فيه.
 */
export function backupErrorKind(err){
  const code=String((err&&err.message)||'');
  if(code==='backup-version')return 'version';
  if(code==='backup-notfile'||code==='backup-format'||code==='backup-store'||code==='backup-row'||code==='backup-photo')return 'corrupt';
  if(err&&(err.name==='OperationError'||err.name==='DataError'||err.name==='SyntaxError'))return 'password';
  return 'corrupt';
}

export function allowedBackupSetting(k){
  return ['main','current','counters'].includes(k) || /^(?:pipeline:|designLog:|design-room-photo:|unfinished-order:)/.test(k);
}
export async function backupRecordsWithMedia(stores){
  const out={...stores,settings:stores.settings.filter(r=>allowedBackupSetting(r.key)),media:[]};
  let photoBytes=0;
  for(const {blob,...item} of stores.media){
    if(!(blob instanceof Blob)) throw new Error('backup-photo');
    photoBytes+=blob.size;
    if(photoBytes>ENCRYPTED_BACKUP_LIMIT*0.6) throw new Error('backup-size');
    const bytes=new Uint8Array(await blob.arrayBuffer());
    let str='';
    for(let i=0;i<bytes.length;i+=8192) str+=String.fromCharCode(...bytes.subarray(i,i+8192));
    out.media.push({...item,photo:btoa(str),mime:blob.type});
  }
  // أي Blob في أي ستور بيتكتب base64 — مفيش Blob بيطلع كائن فاضي في أي مسار
  const encoded = await encodeDeep(out, null);
  return {app:'sanaie-alumetal-complete',version:1,exportedAt:new Date().toISOString(),stores:encoded};
}
export function validatedRestoreData(obj,names){
  if(obj?.app!=='sanaie-alumetal-complete') throw new Error('backup-notfile');
  if(obj.version!==1) throw new Error('backup-version');
  if(!obj.stores || !obj.stores.workshops?.length) throw new Error('backup-format');
  // نسخة أقدم بتنقص مخازن جديدة: بناخد اللي فيها، والمخزن الغايب بيفضل زي ما هو
  for(const key of Object.keys(obj.stores)) if(!names.includes(key)) throw new Error('backup-store');
  const result={};
  for(const name of names){
    const rows=obj.stores[name];
    if(rows===undefined) continue;
    if(!Array.isArray(rows)) throw new Error('backup-store');
    const ids=new Set();
    result[name]=rows.map(row=>{
      const id=name==='settings'?row?.key:row?.id;
      if(typeof id!=='string'||!id||ids.has(id)||(name==='settings'&&!allowedBackupSetting(id)))throw new Error('backup-row');
      ids.add(id);
      if(name!=='media')return decodeDeep(row);
      if(typeof row.photo!=='string'||typeof row.mime!=='string')throw new Error('backup-photo');
      const {photo,mime,...item}=row;
      return {...item,blob:new Blob([Uint8Array.from(atob(photo),c=>c.charCodeAt(0))],{type:mime})};
    });
  }
  return result;
}
