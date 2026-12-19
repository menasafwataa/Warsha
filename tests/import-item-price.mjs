// استيراد الأصناف من Excel: السعر العربي «١٥٠٠» كان بيتسجل صفر
import assert from 'node:assert/strict';
import { importItems } from '../importing.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const cols = { name: 0, code: 1, price: 2 };
const prev = (rows) => ({ columns: cols, rows, count: rows.length });

ok('سعر مكتوب بالأرقام العربية بيتقري صح مش صفر', () => {
  const r = importItems(prev([['زجاج ٦', 'G6', '١٥٠٠']]), []);
  assert.equal(r.added.length, 1);
  assert.equal(r.added[0].price, 1500, 'السعر العربي اتقري');
  assert.equal(r.errors.length, 0, 'مفيش تحذير على رقم سليم');
});

ok('فاصلة عربية/إنجليزية وخانات عملة بتتقري', () => {
  const r = importItems(prev([
    ['أ', 'A1', '1,250.75'],
    ['ب', 'B1', '٢٬٤٠٠'],
    ['ج', 'C1', '٣٠٠ ج.م'],
    ['د', 'D1', '500 جنيه']
  ]), []);
  assert.deepEqual(r.added.map((x) => x.price), [1250.75, 2400, 300, 500]);
});

ok('خانة فاضية = سعر مش معروف، مش صفر', () => {
  const r = importItems(prev([['هـ', 'E1', '']]), []);
  assert.equal(r.added[0].price, null, 'الفاضي null');
});

ok('سعر مش رقم بيتحذّر منه بدل ما يتسجل صفر', () => {
  const r = importItems(prev([['و', 'W1', 'حسب الاتفاق']]), []);
  assert.equal(r.added[0].price, null, 'مفيش صفر كاذب');
  assert.equal(r.errors.length, 1, 'فيه تحذير في تقرير المطابقة');
  assert.match(r.errors[0], /حسب الاتفاق/);
});

ok('صنف موجود: سعر عربي جديد بيحدّث السعر القديم', () => {
  const existing = [{ id: 'acc-1', code: 'G6', name: 'زجاج ٦', unit: 'م²', price: 900 }];
  const r = importItems(prev([['زجاج ٦', 'G6', '١٥٠٠']]), existing);
  assert.equal(r.updated.length, 1);
  assert.equal(r.updated[0].price, 1500);
});

console.log(`\n✓ ${pass} اختبار ناجح (سعر الاستيراد)`);
