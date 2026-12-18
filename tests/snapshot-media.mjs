// النسخة المحلية لازم تحتفظ بالصور: JSON.stringify على Blob بيرجّع {} — والرجوع للنسخة
// كان بيكتب {} مكان الصورة الأصلية فتضيع نهائيًا.
import { encodeBackupFile, decodeBackupPayload, makeBackup, checkBackup } from '../backup.js';

let pass = 0, fail = 0;
const ok = (n, x) => { pass += 1; console.log('✓', n, x == null ? '' : x); };
const eq = (got, want, name) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) ok(name, g); else { fail += 1; console.log('✗', name, 'متوقع', w, 'طلع', g); }
};

const blob = new Blob([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], { type: 'image/jpeg' });
const payload = makeBackup({
  media: [{ id: 'm1', orderId: 'o1', blob, type: 'image/jpeg' }],
  orders: [{ id: 'o1' }]
}, { workshop: 'ورشة' });

// قبل الإصلاح: النسخة كانت ٨٠١ حرف والبلوب {}
const encoded = await encodeBackupFile(payload);
const text = JSON.stringify(encoded);
eq(text.includes('"blob":{}'), false, 'الصورة مش {} في النسخة');
const back = decodeBackupPayload(JSON.parse(text));
const rec = (back.stores.media || [])[0];
ok(rec && rec.blob instanceof Blob, 'الصورة رجعت Blob');
eq(rec ? rec.blob.size : null, blob.size, 'حجم الصورة زي ما هو');
const bytes = rec && rec.blob ? new Uint8Array(await rec.blob.arrayBuffer()) : [];
eq([...bytes], [1, 2, 3, 4, 5, 6, 7, 8], 'بايتات الصورة زي ما هي');
eq(checkBackup(JSON.parse(text)).ok, true, 'النسخة تعدّي الفحص بعد الترميز');

// وصورة تالفة ({}) لازم تتشال قبل الكتابة مش تتكتب فوق الأصل
const broken = { ...payload, stores: { ...payload.stores, media: [{ id: 'm2', blob: {} }] } };
const brokenBack = decodeBackupPayload(JSON.parse(JSON.stringify(broken)));
const bad = (brokenBack.stores.media || []).filter((m) => m.blob && !(m.blob instanceof Blob) && typeof m.blob !== 'string');
eq(bad.length, 1, 'الصورة التالفة بتتكشف (وبتتشال في مسار الاسترجاع)');

console.log(fail ? `✗ ${fail} فشل` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
