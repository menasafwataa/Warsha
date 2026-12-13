// تعارضات المزامنة: صف واحد لكل مستند، رقمه الحقيقي، والفرق بين النسختين.
import assert from 'node:assert/strict';
import { conflictRows, conflictDocKey, conflictDocNumber, conflictMoney, firstConflictIndex } from '../syncconflicts.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };

const inv = (total, number = 1001) => ({ id: 'inv1', number, total, customer: { name: 'عميل' } });
const conflict = (over = {}) => ({
  docId: 'inv1', kind: 'invoice',
  local: { doc: inv(16500), hlc: '1797173699973:0:a' },
  server: { doc: inv(17000), hlc: '1797173593379:0:b' },
  at: '2026-12-13T14:53:00.000Z', resolved: false, ...over
});

t('تعارضين على نفس المستند = صف واحد بعدد ٢', () => {
  const rows = conflictRows([conflict(), conflict()]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].count, 2);
  assert.deepEqual(rows[0].indexes, [0, 1]);
});

t('مستندين مختلفين = صفين', () => {
  const rows = conflictRows([conflict(), conflict({ docId: 'inv2' })]);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map((r) => r.docId).sort(), ['inv1', 'inv2']);
});

t('المبلغ في النسختين بيتعرض صح (نسختي ١٦٥٠٠ / السحابة ١٧٠٠٠)', () => {
  const [row] = conflictRows([conflict()]);
  assert.equal(row.localMoney, 16500);
  assert.equal(row.serverMoney, 17000);
  assert.equal(row.sameMoney, false);
});

t('نفس المبلغ في النسختين = sameMoney', () => {
  const [row] = conflictRows([conflict({ local: { doc: inv(17000) } })]);
  assert.equal(row.sameMoney, true);
});

t('رقم المستند الحقيقي بيتقرا من أكتر من اسم حقل', () => {
  assert.equal(conflictDocNumber({ number: 1001 }), '1001');
  assert.equal(conflictDocNumber({ invoiceNo: 'A-77' }), 'A-77');
  assert.equal(conflictDocNumber({ id: 'inv1' }), '');
  assert.equal(conflictDocNumber(null), '');
});

t('المبلغ بيتقرا حسب نوع المستند، وغير مستند الفلوس مالوش مبلغ', () => {
  assert.equal(conflictMoney('invoice', { total: 16500 }), 16500);
  assert.equal(conflictMoney('payment', { amount: 2000 }), 2000);
  assert.equal(conflictMoney('customer', { total: 999 }), null);
  assert.equal(conflictMoney('invoice', { total: '' }), null);
  assert.equal(conflictMoney('invoice', { total: 'abc' }), null);
});

t('التعارض المحلول مش بيظهر في الصفوف', () => {
  const rows = conflictRows([conflict({ resolved: true }), conflict()]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].count, 1);
  assert.deepEqual(rows[0].indexes, [1]);
});

t('مفتاح المستند بيفرّق بين الأنواع', () => {
  assert.notEqual(conflictDocKey({ kind: 'invoice', docId: 'x' }), conflictDocKey({ kind: 'payment', docId: 'x' }));
  assert.equal(firstConflictIndex([conflict(), conflict()], conflictDocKey(conflict())), 0);
  assert.equal(firstConflictIndex([conflict({ resolved: true })], conflictDocKey(conflict())), -1);
});

t('من غير تعارضات مفيش صفوف', () => {
  assert.deepEqual(conflictRows([]), []);
  assert.deepEqual(conflictRows(undefined), []);
});

console.log(`\n✓ ${pass} اختبار ناجح (تعارضات المزامنة)`);
