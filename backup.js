// نسخة احتياطية واسترجاع: كل بيانات الورشة في ملف واحد على الموبايل.
// تغيير الموبايل أو مسح التخزين مش بيضيّع الشغل: يتنزّل ملف، ويتفتح على الجهاز الجديد.
//
// الملف JSON عادي، ومكتوب فيه رقم النسخة والتاريخ، والاسترجاع بيرفض أي ملف مش
// من البرنامج أو ناقص، وبيسأل قبل ما يمسح اللي موجود.

export const BACKUP_VERSION = 1;

export const BACKUP_STORES = [
  'workshops', 'customers', 'orders', 'invoices', 'workers', 'wages',
  'attendance', 'expenses', 'maintenance', 'payments', 'suppliers', 'supplierMoves',
  // مسقط الأوضة والتصاميم: لازم يكونوا في النسخة الاحتياطية، وإلا الاسترجاع بيرفض الملف
  'rooms', 'designs'
];

/** بيعمل ملف النسخة من اللي في الذاكرة. */
export function makeBackup(data = {}, meta = {}) {
  const stores = {};
  for (const name of BACKUP_STORES) stores[name] = Array.isArray(data[name]) ? data[name] : [];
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
  const names = {
    customers: 'عميل', orders: 'أمر شغل', invoices: 'فاتورة', workers: 'صنايعي',
    wages: 'أجر', attendance: 'حضور', expenses: 'مصروف', maintenance: 'صيانة',
    payments: 'تحصيل', suppliers: 'مورد', supplierMoves: 'حركة مورد', workshops: 'ورشة'
  };
  for (const [k, v] of Object.entries(c.counts)) if (v) parts.push(`${v} ${names[k] || k}`);
  return `${parts.join(' · ')} — اتصدّرت ${c.exportedAt.slice(0, 10)}`;
}

/** اسم ملف النسخة. */
export function backupFileName(workshop, date = new Date()) {
  const d = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const w = String(workshop || 'الورشة').replace(/[\\/:*?"<>|]/g, '-').trim().slice(0, 30);
  return `نسخة-${w}-${d}.json`;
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
  if (!prefix(bytes) || bytes.length<n+16 || bytes.length>ENCRYPTED_BACKUP_LIMIT || SECURE_VERSION!==1) throw new Error('backup-format');
  const iv=bytes.subarray(offset+16,n),key=await backupKey(password,bytes.subarray(offset,offset+16),'decrypt');
  const clear=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:HEADER},key,bytes.subarray(n)));
  try {return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(clear));} finally {clear.fill(0);}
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
  return {app:'sanaie-alumetal-complete',version:1,exportedAt:new Date().toISOString(),stores:out};
}
export function validatedRestoreData(obj,names){
  if(obj?.app!=='sanaie-alumetal-complete' || obj.version!==1 || !obj.stores || !obj.stores.workshops?.length || Object.keys(obj.stores).length!==names.length) throw new Error('backup-format');
  const result={};
  for(const name of names){
    const rows=obj.stores[name];
    if(!Array.isArray(rows)) throw new Error('backup-store');
    const ids=new Set();
    result[name]=rows.map(row=>{
      const id=name==='settings'?row?.key:row?.id;
      if(typeof id!=='string'||!id||ids.has(id)||(name==='settings'&&!allowedBackupSetting(id)))throw new Error('backup-row');
      ids.add(id);
      if(name!=='media')return row;
      if(typeof row.photo!=='string'||typeof row.mime!=='string')throw new Error('backup-photo');
      const {photo,mime,...item}=row;
      return {...item,blob:new Blob([Uint8Array.from(atob(photo),c=>c.charCodeAt(0))],{type:mime})};
    });
  }
  return result;
}
