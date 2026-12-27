// دهان = مستحق على المورد + تكلفة الشهر مرة واحدة (قرار مينا ٢٦ ديسمبر)
import assert from 'node:assert/strict';
import { paintingBatch, paintingReturn, batchCost, paintingMonthCost } from '../painting.js';
import { supplierStatement, supplierTotals } from '../payments.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const batch = paintingBatch({
  supplierId: 'sup-paint', date: '2026-12-04', dueDate: '2026-12-10', pricePerBar: 40,
  lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 4 }]
});

t('تكلفة الشهر = تكلفة الدفعة', () => {
  assert.equal(batchCost(batch, []).amount, 160);
  assert.equal(paintingMonthCost([batch], [], '2026-12').amount, 160);
  assert.equal(paintingMonthCost([batch], [], '2027-01').amount, 0);
});

t('المرتجع المرفوض بيقلل تكلفة الشهر بنفس الرقم', () => {
  const r = paintingReturn({ batchId: batch.id, date: '2026-12-08', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 3, rejected: 1 }] });
  assert.equal(batchCost(batch, [r]).amount, 120);
  assert.equal(paintingMonthCost([batch], [r], '2026-12').amount, 120);
});

t('دفعة من غير سعر بتتعد مش معروفة مش صفر', () => {
  const noPrice = paintingBatch({ supplierId: 's', date: '2026-12-05', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2 }] });
  const m = paintingMonthCost([batch, noPrice], [], '2026-12');
  assert.equal(m.amount, 160);
  assert.equal(m.missing, 1);
});

t('الدهان بيبان سطر في كشف المورد وبيزود الرصيد', () => {
  const supplier = { id: 'sup-paint', openingBalance: 0 };
  const moves = [{ id: 'p1', supplierId: 'sup-paint', kind: 'purchase', date: '2026-12-01', amount: 1000 }];
  const paintingRows = [{ id: 'paint-' + batch.id, date: batch.date, kind: 'painting', amount: 160, note: 'دهان' }];
  const st = supplierStatement(supplier, moves, { paintingRows });
  assert.equal(st.rows.length, 2);
  assert.equal(st.rows[1].kind, 'painting');
  assert.equal(st.painting, 160);
  assert.equal(st.purchases, 1000);
  assert.equal(st.balance, 1160);
  // الرصيد اللي فوق = آخر رصيد تحت
  assert.equal(st.rows[st.rows.length - 1].balance, st.balance);
});

t('الدفع بيقلل الرصيد والدهان بيفضل محسوب', () => {
  const supplier = { id: 'sup-paint', openingBalance: 0 };
  const moves = [
    { id: 'p1', supplierId: 'sup-paint', kind: 'purchase', date: '2026-12-01', amount: 1000 },
    { id: 'pay1', supplierId: 'sup-paint', kind: 'payment', date: '2026-12-20', amount: 600 }
  ];
  const st = supplierStatement(supplier, moves, { paintingRows: [{ id: 'paint-1', date: '2026-12-04', kind: 'painting', amount: 160 }] });
  assert.equal(st.balance, 560);
  const tot = supplierTotals(supplier, st.rows.filter((r) => r.kind !== 'purchaseReturn'));
  assert.equal(tot.painting, 160);
  assert.equal(tot.balance, 560);
});

console.log(`\n✓ ${pass} اختبار ناجح (دهان مستحق)`);
