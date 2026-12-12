// معرض الأعمال: كل «صورة التصميم للعميل» بتتحفظ لوحدها مع اسم العميل والتاريخ والمقاسات،
// فتبقى الشغل اللي الورشة بتوريه لعميل جديد. الصورة نفسها في مخزن الصور (media)،
// والسطر هنا بيانات بس — البحث والفلتر بيشتغلوا أوف لاين على السطور دي.
export const GALLERY_STORE = 'gallery';

const ar = (v) => String(v == null ? '' : v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const r0 = (n) => Math.round(Number(n) || 0);

/** مقاسات الأمر في سطر: عدد الوحدات ومقاس الغرفة. */
export function gallerySizes(order = {}) {
  const units = order.units || [];
  const room = (order.design && order.design.room) || {};
  const w = r0(room.widthCm);
  const d = r0(room.depthCm);
  const parts = [`${ar(units.length)} ${units.length === 1 ? 'وحدة' : 'وحدات'}`];
  if (w > 0 && d > 0) parts.push(`غرفة ${ar(w)}×${ar(d)} سم`);
  return parts.join(' · ');
}

/** سطر المعرض من أمر شغل + صورة محفوظة. */
export function galleryRecord({ order = {}, imageId, at, note = '' } = {}) {
  const customer = order.customer || {};
  const when = at || new Date().toISOString();
  return {
    id: `gal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    orderId: order.id || null,
    imageId: imageId || null,
    customerName: String(customer.name || '').trim(),
    customerPhone: String(customer.phone || '').trim(),
    date: String(order.date || when.slice(0, 10)),
    at: when,
    sizes: gallerySizes(order),
    unitsCount: (order.units || []).length,
    total: order.total == null ? null : Number(order.total),
    note: String(note || '').trim(),
    workshopId: order.workshopId || null
  };
}

/**
 * فلتر المعرض: بحث بالاسم أو التاريخ أو الملاحظة أو المقاس،
 * ومدى أيام (٠ = الكل). الأحدث الأول.
 */
export function filterGallery(items = [], { q = '', days = 0, now = new Date() } = {}) {
  const query = String(q || '').trim().toLowerCase();
  let list = [...(items || [])].sort((a, b) => String(b.at || b.date).localeCompare(String(a.at || a.date)));
  const d = Number(days) || 0;
  if (d > 0) {
    const since = new Date(now.getTime() - d * 86400000).toISOString().slice(0, 10);
    list = list.filter((it) => String(it.at || it.date || '').slice(0, 10) >= since);
  }
  if (query) {
    list = list.filter((it) => `${it.customerName || ''} ${it.date || ''} ${it.note || ''} ${it.sizes || ''}`
      .toLowerCase().includes(query));
  }
  return list;
}

export function galleryStats(items = []) {
  const names = new Set((items || []).map((i) => i.customerName).filter(Boolean));
  return { count: (items || []).length, customers: names.size };
}

/** اسم الملف اللي بيتشارك للعميل: تصميم-اسم-العميل-التاريخ.jpg */
export function galleryFileName(rec = {}) {
  const name = String(rec.customerName || 'عميل').replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '-');
  const date = String(rec.date || '').trim();
  return `تصميم-${name}${date ? '-' + date : ''}.jpg`;
}
