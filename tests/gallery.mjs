// اختبارات معرض الأعمال: السطر اللي بيتحفظ مع كل صورة، والبحث والفلتر بالأيام.
// بتتشغل بـ: node tests/gallery.mjs
import { galleryRecord, gallerySizes, filterGallery, galleryStats, galleryFileName } from '../gallery.js';

let pass = 0;
const fails = [];
const ok = (cond, name, extra = '') => { if (cond) pass++; else fails.push(name + (extra ? ' — ' + extra : '')); };
const eq = (a, b, name) => ok(String(a) === String(b), name, `متوقع ${b}، طلع ${a}`);

const order = {
  id: 'o-1', date: '2026-12-10', total: 45000, workshopId: 'ws-main',
  customer: { name: 'أحمد سمير', phone: '0100' },
  units: [{ id: 'u1', widthCm: 60, heightCm: 80 }, { id: 'u2', widthCm: 40, heightCm: 80 }],
  design: { room: { widthCm: 400, depthCm: 350 } }
};

{
  const rec = galleryRecord({ order, imageId: 'gal-img-1', at: '2026-12-10T09:00:00.000Z' });
  eq(rec.customerName, 'أحمد سمير', 'اسم العميل بيتحفظ مع الصورة');
  eq(rec.imageId, 'gal-img-1', 'معرّف الصورة محفوظ');
  eq(rec.orderId, 'o-1', 'الأمر مربوط بالصورة');
  eq(rec.date, '2026-12-10', 'التاريخ من الأمر');
  eq(rec.sizes, '2 وحدات · غرفة 400×350 سم', 'المقاسات بأرقام لاتينية (قرار v729)');
  ok(rec.id && rec.id.startsWith('gal-'), 'لكل صورة معرّف لوحده');
  eq(rec.total, 45000, 'قيمة الأمر محفوظة');
}

{
  ok(gallerySizes({ units: [] }) === '0 وحدات', 'أمر من غير وحدات لسه بيوصف', gallerySizes({ units: [] }));
  ok(gallerySizes({ units: [{ id: 'u' }], design: { room: {} } }).includes('وحدة'), 'وحدة واحدة بصيغة المفرد');
}

{
  const list = [
    galleryRecord({ order, imageId: 'a', at: '2026-12-10T09:00:00.000Z' }),
    galleryRecord({ order: { ...order, id: 'o-2', date: '2026-11-01', customer: { name: 'منى' } }, imageId: 'b', at: '2026-11-01T09:00:00.000Z' }),
    galleryRecord({ order: { ...order, id: 'o-3', date: '2026-12-11', customer: { name: 'كريم' } }, imageId: 'c', at: '2026-12-11T09:00:00.000Z' })
  ];
  const now = new Date('2026-12-12T00:00:00.000Z');
  eq(filterGallery(list, { now })[0].customerName, 'كريم', 'الأحدث الأول');
  eq(filterGallery(list, { q: 'أحمد', now }).length, 1, 'البحث بالاسم');
  eq(filterGallery(list, { q: 'منى', now }).length, 1, 'البحث باسم تاني');
  eq(filterGallery(list, { q: 'مش موجود', now }).length, 0, 'بحث من غير نتيجة');
  eq(filterGallery(list, { days: 7, now }).length, 2, 'آخر ٧ أيام: صورتين');
  eq(filterGallery(list, { days: 60, now }).length, 3, 'آخر ٦٠ يوم: الكل');
  eq(filterGallery(list, { q: '2026-11', now }).length, 1, 'البحث بالتاريخ');
  const st = galleryStats(list);
  eq(st.count, 3, 'عدد الصور');
  eq(st.customers, 3, 'عدد العملاء');
}

{
  eq(galleryFileName({ customerName: 'أحمد سمير', date: '2026-12-10' }), 'تصميم-أحمد-سمير-2026-12-10.jpg', 'اسم ملف المشاركة');
  ok(galleryFileName({}).includes('عميل'), 'من غير اسم لسه بيطلع ملف', galleryFileName({}));
}


// العدد المكتوب على الشاشة لازم يعد اللي المستخدم شايفه بعد الفلتر
{
  const a = galleryRecord({ order: { ...order, id: 'o-a' }, imageId: 'i-a', at: '2026-12-26T10:00:00.000Z' });
  const b = galleryRecord({ order: { ...order, id: 'o-b', customer: { name: 'سامي فؤاد' } }, imageId: 'i-b', at: '2026-11-01T10:00:00.000Z' });
  const items = [a, b];
  eq(galleryStats(items).count, 2, 'من غير فلتر: العدد ٢');
  const miss = filterGallery(items, { q: 'zzz', now: new Date('2026-12-26T12:00:00Z') });
  eq(galleryStats(miss).count, 0, 'بحث مش لاقي حاجة: العدد صفر مش ٢');
  const hit = filterGallery(items, { q: 'سامي', now: new Date('2026-12-26T12:00:00Z') });
  eq(galleryStats(hit).count, 1, 'بحث باسم عميل: العدد ١');
  eq(galleryStats(hit).customers, 1, 'عملاء الفلتر ١');
  const last7 = filterGallery(items, { days: 7, now: new Date('2026-12-26T12:00:00Z') });
  eq(galleryStats(last7).count, 1, 'آخر ٧ أيام: العدد ١');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (معرض الأعمال)`);
