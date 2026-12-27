// «سكينة (تشابك)» قطعة رأسية: طولها من ارتفاع الفتحة، ولازم يبقى أقل من الارتفاع.
import assert from 'node:assert/strict';
import { cutListFor } from '../deductions.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const rows = cutListFor('tango60', 2, 1200, 1000, { H1: 1000 }) || [];
const inter = rows.filter((r) => /تشابك/.test(String(r.role || '')));

ok('قايمة القص فيها سطر التشابك للدرفتين', () => {
  assert.ok(inter.length > 0, 'مفيش سطر تشابك — اتأكد من المعرّف');
});

ok('طول التشابك من الارتفاع مش العرض', () => {
  const len = inter[0].lengthMm;
  assert.equal(len, 911, 'المتوقع 1000 − 89');
  assert.ok(len < 1000, 'التشابك أطول من الفتحة');
});

console.log(`\n✓ ${pass} اختبار ناجح (محور التشابك)`);
