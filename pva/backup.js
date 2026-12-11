// نسخة احتياطية واسترجاع: كل بيانات الورشة في ملف واحد على الموبايل.
// تغيير الموبايل أو مسح التخزين مش بيضيّع الشغل: يتنزّل ملف، ويتفتح على الجهاز الجديد.
//
// الملف JSON عادي، ومكتوب فيه رقم النسخة والتاريخ، والاسترجاع بيرفض أي ملف مش
// من البرنامج أو ناقص، وبيسأل قبل ما يمسح اللي موجود.

export const BACKUP_VERSION = 1;

export const BACKUP_STORES = [
  'workshops', 'customers', 'orders', 'invoices', 'workers', 'wages',
  'attendance', 'expenses', 'maintenance', 'payments', 'suppliers', 'supplierMoves'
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
