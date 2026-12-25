// النسخة الاحتياطية على أجزاء: نفس بايتات JSON.stringify بالحرف
import { backupBlobParts, backupBlob } from '../backup.js';
import assert from 'node:assert';

let n = 0; const ok = (m) => { n += 1; console.log('✓ ' + m); };

const payload = {
  app: 'sanaie-alumetal', version: 4, exportedAt: '2026-12-25T10:00:00.000Z', workshop: 'ورشة «القياس»',
  settings: { workshop: { name: 'ورشة' }, n: 12.5 },
  counters: null,
  stores: {
    orders: Array.from({ length: 50 }, (_, i) => ({ id: 'o' + i, number: i + 1, total: 1000 + i, note: i === 3 ? 'سطر\nجديد "بعلامات"' : '' })),
    media: [{ id: 'm1', blob: { __b64: 'AAAA', __mime: 'image/png' } }, { id: 'm2' }],
    empty: []
  },
  skippedPhotos: 0
};
const parts = backupBlobParts(payload);
assert.ok(Array.isArray(parts) && parts.length > 50, 'الأجزاء مش متقسّمة');
const blob = backupBlob(payload);
const text = await blob.text();
assert.strictEqual(text, JSON.stringify(payload), 'البايتات مختلفة عن JSON.stringify');
ok('الأجزاء بتطلع نفس JSON.stringify بالحرف');

const small = { a: 1, stores: {}, b: 'نص' };
assert.strictEqual(await backupBlob(small).text(), JSON.stringify(small));
ok('حمولة صغيرة كمان مطابقة');

assert.strictEqual(blob.type, 'application/json');
ok('نوع الملف application/json');

console.log(`\n✓ ${n} اختبار ناجح (نسخة احتياطية على أجزاء)`);
