// مورد إلزامي في الشراء الآجل، والمشتريات الآجلة من غير مورد بتظهر كبند لوحدها.
import assert from 'node:assert/strict';
import { unassignedCredit, supplierTotals } from '../payments.js';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('الآجل من غير مورد بيوقف الحفظ برسالة واضحة', () => {
  assert.ok(/rec\.terms === 'credit' && !rec\.supplierId/.test(app), 'التوريد مش محمي');
  assert.ok(/'credit' && !fd\.get\('supplierId'\)/.test(app), 'فاتورة الشراء مش محمية');
  assert.ok(/pur\.supplierRequired/.test(app), 'مفيش رسالة');
});

ok('بند «مشتريات آجلة من غير مورد» بيجمع اللي مالوش مورد بس', () => {
  const moves = [
    { kind: 'purchase', amount: 6000 },
    { kind: 'purchase', amount: 1000, supplierId: 's1' },
    { kind: 'payment', amount: 500 }
  ];
  const u = unassignedCredit(moves);
  assert.equal(u.purchases, 6000);
  assert.equal(u.balance, 5500, 'بعد الدفعة من غير مورد');
});

ok('المورد ليه حسابه لوحده', () => {
  const t = supplierTotals({}, [{ kind: 'purchase', amount: 1000, supplierId: 's1' }]);
  assert.equal(t.balance, 1000);
});

ok('البند بيظهر في شاشة الموردين', () => {
  assert.ok(/sup\.unassigned/.test(app), 'البند مش معروض');
});

console.log(`\n✓ ${pass} اختبار ناجح (المورد الإلزامي)`);
