// وسم «تقديري» في الإعدادات: كل مدخل تكلفة تقديري بيقول كده + تاريخ آخر تحديث.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_SETTINGS, estimateInputs } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('شارة «تقديري» موجودة وبتاخد تاريخ', () => {
  assert.ok(/function estimateBadge\(isEstimate, at\)/.test(app), 'مفيش شارة');
  assert.ok(/est\.tag2/.test(app), 'الشارة مش من القاموس');
  assert.ok(/arDate\(String\(at\)\.slice\(0, 10\)\)/.test(app), 'الشارة مش بتعرض التاريخ');
});

ok('سعر الكيلو في شاشة القطاع عليه شارة', () => {
  assert.ok(/estimateBadge\(ps\.source === 'estimate' \|\| ps\.verified === false, ps\.priceUpdatedAt\)/.test(app), 'مفيش شارة على سعر القطاع');
});

ok('سعر الكيلو في تعديل النظام عليه شارة', () => {
  assert.ok(/estimateBadge\(m\.source === 'estimate' \|\| m\.verified === false, m\.priceUpdatedAt\)/.test(app), 'مفيش شارة في تعديل النظام');
});

ok('المصنعية عليها شارة، وبتختفي لما الورشة تكتبها', () => {
  assert.ok(/estimateBadge\(S\.labourSource !== 'workshop', S\.labourUpdatedAt\)/.test(app), 'مفيش شارة على المصنعية');
  assert.ok(/state\.settings\.labourSource = 'workshop'/.test(app), 'الحفظ مش بيسجّل إنها بقت من الورشة');
});

ok('شاشة التكاليف بتعدّد التقديرات بالأرقام', () => {
  assert.ok(/estimateInputs\(S\)/.test(app), 'الشاشة مش بتقرا التقديرات');
  const est = estimateInputs(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  assert.ok(est.any, 'الإعدادات الافتراضية مش متعرف عليها كتقدير');
});

console.log(`\n✓ ${pass} اختبار ناجح (وسم التقديرات)`);
