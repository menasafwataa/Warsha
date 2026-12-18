// عمولة المندوب: السند العكسي بيعكس التحصيل والعمولة، مش دفعة مستقلة
import assert from 'node:assert/strict';
import { collectionRecord, reversalRecord } from '../payments.js';
import { commissionReport } from '../reps.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const settings = { reps: [{ id: 'rep1', name: 'مندوب', ratePct: 2, active: true }] };
const pay = { ...collectionRecord({ amount: 5000, method: 'cash', date: '2026-12-10', invoiceId: 'inv1' }), repId: 'rep1' };
const rev = reversalRecord(pay, { reason: 'غلط' });

t('السند العكسي واخد مندوب الدفعة الأصلية', () => {
  assert.equal(rev.repId, 'rep1');
});

t('بعد العكس: تحصيل المندوب صفر وعمولته صفر', () => {
  const r = commissionReport([pay, rev], settings);
  const row = r.rows.find((x) => x.repId === 'rep1');
  assert.equal(row.collected, 0);
  assert.equal(row.commission, 0);
});

t('من غير عكس: التحصيل ٥٠٠٠ والعمولة ١٠٠', () => {
  const r = commissionReport([pay], settings);
  const row = r.rows.find((x) => x.repId === 'rep1');
  assert.equal(row.collected, 5000);
  assert.equal(row.commission, 100);
});

t('السند العكسي مش بيتحسب في «دفعات مش منسوبة»', () => {
  const r = commissionReport([pay, rev], settings);
  assert.equal(r.totals.unassignedAmount, 0);
  assert.equal(r.unassigned.length, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (عمولة المندوب والسند العكسي)`);
