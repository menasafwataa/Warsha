// إجمالي الأمر: المسودة بتعرض المحسوب مع وسم، ومجموع المعتمدين مايزيدش بيها.
import assert from 'node:assert/strict';
import { orderDisplayTotal, approvedOrdersTotal, isDraftOrder } from '../orderdisplay.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };

const LINES = [{ name: 'وحدة', total: 10726 }];
const draft = { id: 'o1', total: null, itemsTotal: 0, lines: LINES };
const approved = { id: 'o2', total: 10726, itemsTotal: 10726, lines: LINES };

t('المسودة بتعرض الإجمالي المحسوب من بنودها مش صفر', () => {
  const v = orderDisplayTotal(draft, () => ({ total: 10726 }));
  assert.equal(v.amount, 10726);
  assert.equal(v.draft, true);
  assert.equal(v.source, 'computed');
});

t('المسودة عليها وسم مسودة، والمعتمد لأ', () => {
  assert.equal(orderDisplayTotal(draft, () => ({ total: 10726 })).draft, true);
  assert.equal(orderDisplayTotal(approved, () => ({ total: 10726 })).draft, false);
  assert.equal(isDraftOrder(draft), true);
  assert.equal(isDraftOrder(approved), false);
});

t('لو الحساب مش راضي يطلع، بنقول «مش محسوب» مش صفر', () => {
  assert.equal(orderDisplayTotal(draft, () => null).amount, null);
  assert.equal(orderDisplayTotal(draft, () => ({ total: null })).amount, null);
  assert.equal(orderDisplayTotal(draft, () => { throw new Error('boom'); }).amount, null);
  assert.equal(orderDisplayTotal({ total: '' }, () => null).amount, null);
});

t('المعتمد بيتقرا من المخزن زي ما هو (مش بيعيد الحساب)', () => {
  let called = false;
  const v = orderDisplayTotal(approved, () => { called = true; return { total: 1 }; });
  assert.equal(v.amount, 10726);
  assert.equal(called, false);
  assert.equal(v.source, 'stored');
});

t('مجموع الأوامر المعتمدة مايزيدش بالمسودة', () => {
  assert.equal(approvedOrdersTotal([approved]), 10726);
  assert.equal(approvedOrdersTotal([approved, draft]), 10726);
  assert.equal(approvedOrdersTotal([draft, draft]), 0);
  assert.equal(approvedOrdersTotal([]), 0);
});

t('إجمالي صفر معتمد بيتحسب معتمد مش مسودة', () => {
  const zero = { id: 'o3', total: 0 };
  assert.equal(isDraftOrder(zero), false);
  assert.equal(orderDisplayTotal(zero, () => null).amount, 0);
  assert.equal(approvedOrdersTotal([zero, draft]), 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (إجمالي الأمر)`);
