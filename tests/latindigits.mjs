// قرار ٥:٢٩ ص: الأرقام في برنامج الورشة لاتينية (0 1 2 3) زي المندوب.
// السبب: «٠» العربي بيترسم نقطة، فأي رقم فيه صفر كان بيبان غلط («١٠٠» تطلع «١·٠»).
// التِست ده بيفشل لو أي رقم معروض رجع عربي.
import assert from 'node:assert/strict';
import { arDigits, arDate, arTime, egp, arDays } from '../model.js';

let n = 0;
const ok = (name, fn) => { fn(); n++; void name; };
const AR = /[\u0660-\u0669\u06F0-\u06F9]/;

ok('arDigits لاتيني', () => assert.equal(arDigits(2026), '2026'));
ok('صفر لاتيني', () => assert.equal(arDigits(0), '0'));
ok('رقم فيه صفر', () => assert.equal(arDigits(100), '100'));
ok('كسور', () => assert.equal(arDigits(12.5), '12.5'));
ok('نص فاضي', () => assert.equal(arDigits(null), ''));

ok('التاريخ بلا أرقام عربية', () => {
  const d = arDate('2026-12-09');
  assert.ok(!AR.test(d), d);
  assert.ok(d.includes('2026'), d);
  assert.ok(d.includes('9'), d);
  assert.ok(d.includes('ديسمبر'), d);
});

ok('الوقت بلا أرقام عربية', () => {
  const t = arTime('14:30');
  assert.ok(!AR.test(t), t);
  assert.ok(t.includes('2') && t.includes('30'), t);
});

ok('المبلغ بلا أرقام عربية', () => {
  const m = egp(16006.95);
  assert.ok(!AR.test(m), m);
  assert.ok(m.includes('16'), m);
});

ok('عدد الأيام بلا أرقام عربية', () => {
  for (const v of [0, 1, 2, 3, 11, 30]) {
    const s = arDays(v);
    assert.ok(!AR.test(s), s);
  }
});

console.log(`latin-digits: ${n} assertions passed`);
