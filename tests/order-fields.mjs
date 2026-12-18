// أسماء حقول الأمر: أي دالة بتقرا سجل أمر لازم تفهم total/costTotal/areaM2
// (اتكرر غلط في alternatives وworkers وoverheads — كلهم بيطلعوا أصفار).
import { compareRow } from '../alternatives.js';
import { wageAmount } from '../workers.js';

let pass = 0, fail = 0;
const ok = (n, x) => { pass += 1; console.log('✓', n, x == null ? '' : x); };
const eq = (got, want, name) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) ok(name, g); else { fail += 1; console.log('✗', name, 'متوقع', w, 'طلع', g); }
};

// شكل نتيجة computeOrder الحقيقي
const computed = { total: 21859.55, cost: { total: 16815.04 }, areaM2: 3.2 };
const row = compareRow('الأساس', computed, {});
eq(row.sale, 21859.55, 'السعر من total');
eq(row.cost, 16815.04, 'التكلفة من cost.total');
eq(row.profit, 5044.51, 'الربح');
eq(row.areaM2, 3.2, 'المساحة من areaM2');

const order = { total: 20123.59, areaM2: 5.2 };
const S = { wageTypes: [{ key: 'm2', name: 'بالمتر', calc: 'per_m2' }, { key: 'pct', name: 'نسبة', calc: 'pct_of_sale' }] };
const w = { id: 'w1', name: 'صنايعي', wageType: 'm2', rate: 60 };
eq(wageAmount(w, {}, S, order).amount, 312, 'أجر بالمتر من areaM2');
const wp = { id: 'w2', name: 'مندوب', wageType: 'pct', rate: 5 };
eq(wageAmount(wp, {}, S, order).amount, 1006.18, 'نسبة من total');

console.log(fail ? `✗ ${fail} فشل` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
