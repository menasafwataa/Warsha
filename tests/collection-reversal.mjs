// بند ١٤: عكس دفعة بمستند عكسي — مش مسح صامت
import assert from 'node:assert/strict';
import { collectionRecord, reversalRecord, reversalOf, collectionsByMethod } from '../payments.js';
import { paidFromDocs, withDocumentedPaid } from '../invoice.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const pay = collectionRecord({ amount: 1500, method: 'cash', date: '2026-12-10', invoiceId: 'inv1', customerId: 'c1' });

t('السند العكسي بمبلغ سالب ومربوط بالأصل', () => {
  const rev = reversalRecord(pay, { reason: 'اتسجلت مرتين' });
  assert.equal(rev.amount, -1500);
  assert.equal(rev.kind, 'reversal');
  assert.equal(rev.reverses, pay.id);
  assert.equal(rev.invoiceId, 'inv1');
  assert.equal(rev.accountId, pay.accountId);
  assert.equal(rev.note, 'اتسجلت مرتين');
  assert.ok(rev.id !== pay.id);
});

t('الأصل بيفضل في السجل — مفيش مسح', () => {
  const rev = reversalRecord(pay, { reason: 'خطأ' });
  const all = [pay, rev];
  assert.equal(all.length, 2);
  assert.equal(reversalOf(all, pay.id).id, rev.id);
});

t('المدفوع على الفاتورة بيرجع لصفر بالعكس', () => {
  const rev = reversalRecord(pay, { reason: 'خطأ' });
  assert.equal(paidFromDocs('inv1', [pay]), 1500);
  assert.equal(paidFromDocs('inv1', [pay, rev]), 0);
  const inv = withDocumentedPaid({ id: 'inv1', total: 5000, date: '2026-12-01', number: 1 }, [pay, rev], []);
  assert.equal(inv.paid, 0);
  assert.equal(inv.remaining, 5000);
});

t('عكس جزء: سند عكسي بمبلغ أقل', () => {
  const partial = reversalRecord({ ...pay, amount: 500 }, { reason: 'تصحيح مبلغ' });
  assert.equal(paidFromDocs('inv1', [pay, partial]), 1000);
});

t('إجمالي التحصيل بينزل بالعكس', () => {
  const rev = reversalRecord(pay, { reason: 'خطأ' });
  assert.equal(collectionsByMethod([pay], {}, 'all').total, 1500);
  assert.equal(collectionsByMethod([pay, rev], {}, 'all').total, 0);
});

t('العكس مش بيتعكس', () => {
  const rev = reversalRecord(pay, { reason: 'خطأ' });
  assert.equal(reversalOf([pay, rev], rev.id), null);
});

console.log(`\n✓ ${pass} اختبار ناجح (سند عكسي للتحصيل)`);
