// الثابت في عمولة المندوب لكل دفعة، مش مرة في الشهر
import assert from 'node:assert/strict';
import { repRecord, commissionOf, commissionReport } from '../reps.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const rep = repRecord({ name: 'سيد', ratePct: 5, flat: 50 });

t('الثابت بيتحسب مع كل دفعة', () => {
  assert.equal(commissionOf({ amount: 1000 }, rep).amount, 100); // ٥٠ نسبة + ٥٠ ثابت
  assert.equal(commissionOf({ amount: 2000 }, rep).amount, 150); // ١٠٠ + ٥٠
});

t('دفعتين = الثابت مرتين', () => {
  const payments = [
    { id: 'p1', date: '2026-12-01', amount: 1000, repId: rep.id },
    { id: 'p2', date: '2026-12-02', amount: 1000, repId: rep.id }
  ];
  const r = commissionReport(payments, { reps: [rep] }, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(r.totals.collected, 2000);
  assert.equal(r.totals.commission, 200); // ٢ × (٥٠ + ٥٠)
});

t('مندوب من غير نسبة ولا ثابت: عمولته مش معروفة مش صفر', () => {
  const empty = repRecord({ name: 'بلا نسبة' });
  assert.equal(commissionOf({ amount: 1000 }, empty).amount, null);
});

console.log(`\n✓ ${pass} اختبار ناجح (عمولة المندوب)`);
