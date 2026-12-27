// كشف المورد: شراء اتسجل مرتين (حركة يدوية + فاتورة شراء) مايتحسبش مرتين.
// القرار: الحركة تفضل ظاهرة في الكشف معلّمة «مربوطة بفاتورة» وخارج الرصيد — السجل ما بيتشالش.
// ولو الفاتورة نفسها ملهاش حركة خاصة بيها، الحركة المربوطة هي مستندها فبتتحسب مرة واحدة.
import assert from 'node:assert/strict';
import { supplierStatement, isDuplicatePurchaseMove } from '../payments.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const invId = 'pinv-1';
const ownMove = { id: 'mv-own', kind: 'purchase', amount: 25000, date: '2026-12-27', supplierId: 's1', purchaseId: invId, sourcePurchaseId: invId };
const manual = { id: 'mv-manual', kind: 'purchase', amount: 25000, date: '2026-12-27', supplierId: 's1' };
const paid = { id: 'mv-pay', kind: 'payment', amount: 10000, date: '2026-12-27', supplierId: 's1' };
const S = { id: 's1', name: 'مورد', openingBalance: 0 };

t('حركة يدوية اتربطت بفاتورة ليها حركة: بتفضل في الكشف وخارج الرصيد', () => {
  const linked = { ...manual, purchaseId: invId };
  assert.equal(isDuplicatePurchaseMove(linked, [linked, ownMove]), true);
  const st = supplierStatement(S, [linked, ownMove, paid]);
  assert.equal(st.rows.length, 3, 'السطر مايتشالش من السجل');
  const row = st.rows.find((r) => r.id === 'mv-manual');
  assert.equal(row.outOfBalance, true);
  assert.equal(row.linkedTo, invId);
  // 25,000 (الفاتورة) − 10,000 (دفعة) = 15,000، مش 40,000 ولا 5,000
  assert.equal(st.balance, 15000);
});

t('قبل الربط: الاتنين بيتحسبوا (الحالة اللي المستخدم شايفها غلط)', () => {
  const st = supplierStatement(S, [manual, ownMove, paid]);
  assert.equal(st.balance, 40000);
  assert.equal(st.rows.filter((r) => r.outOfBalance).length, 0);
});

t('فاتورة من غير حركة خاصة بيها: الحركة المربوطة بتتحسب مرة واحدة', () => {
  const onlyLinked = { ...manual, purchaseId: invId };
  assert.equal(isDuplicatePurchaseMove(onlyLinked, [onlyLinked]), false);
  const st = supplierStatement(S, [onlyLinked, paid]);
  assert.equal(st.balance, 15000);
});

t('حركة الفاتورة نفسها مايتلمسش حسابها', () => {
  assert.equal(isDuplicatePurchaseMove(ownMove, [manual, ownMove]), false);
});

t('المجموع فوق الكشف بيسيب المكرر بره', () => {
  const linked = { ...manual, purchaseId: invId };
  const st = supplierStatement(S, [linked, ownMove, paid]);
  assert.equal(st.purchases, 25000);
  assert.equal(st.paid, 10000);
});

console.log(`\n${pass} اختبار ناجح (كشف المورد — الشراء المسجل مرتين)`);
