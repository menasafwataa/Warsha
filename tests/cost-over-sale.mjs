// تكلفة بند أعلى من سعره = تحذير ظاهر مش رقم صامت.
// مينا شاف فاتورة بيع 1,920 وتكلفة داخلية 9,859.5 من غير أي تحذير على الشاشة.
import assert from 'node:assert/strict';
import { costOverSale } from '../reports.js';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('تكلفة أعلى من السعر: الفرق والنسبة', () => {
  const r = costOverSale({ cost: 9859.5, sale: 1920 });
  assert.equal(r.over, true);
  assert.equal(r.gap, 7939.5);
  assert.equal(r.pct, 413.52);
});

ok('تكلفة أقل من السعر: مفيش تحذير', () => {
  assert.equal(costOverSale({ cost: 960, sale: 1920 }).over, false);
});

ok('تكلفة غير معروفة أو بيع صفر: مفيش تحذير كاذب', () => {
  assert.equal(costOverSale({ cost: null, sale: 1920 }).over, false);
  assert.equal(costOverSale({ cost: 500, sale: 0 }).over, false);
});

ok('الفاتورة بترسم سطر التحذير', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(/id="invCostWarn"/.test(src), 'مفيش سطر تحذير على الفاتورة');
  assert.ok(/costOverSale\(\{ cost: ic\.cost/.test(src), 'التحذير مش محسوب من تكلفة الفاتورة');
});

console.log(`\n${pass} اختبار ناجح (تكلفة أعلى من السعر)`);
