// الخزنة لازم تتراجع مع السند العكسي (المبلغ السالب = عكس الاتجاه)
import assert from 'node:assert/strict';
import { treasuryLedger, treasuryMoves } from '../treasury.js';
import { collectionRecord, reversalRecord } from '../payments.js';
import { paidFromDocs } from '../invoice.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = { treasury: { accounts: [{ id: 'acc1', name: 'الخزنة', kind: 'cash', opening: 0 }] } };
const pay = { ...collectionRecord({ amount: 5000, method: 'cash', date: '2026-12-10', invoiceId: 'inv1', customerId: 'c1' }), accountId: 'acc1' };
const rev = { ...reversalRecord(pay, { reason: 'اتسجلت مرتين' }), accountId: 'acc1' };

t('دفعة لوحدها: الرصيد ٥٠٠٠', () => {
  const led = treasuryLedger(settings, { payments: [pay] });
  assert.equal(led.total, 5000);
  assert.equal(led.accounts[0].in, 5000);
  assert.equal(led.accounts[0].out, 0);
});

t('دفعة + سند عكسي: الرصيد صفر (مش ٥٠٠٠)', () => {
  const led = treasuryLedger(settings, { payments: [pay, rev] });
  assert.equal(led.total, 0);
  assert.equal(led.accounts[0].balance, 0);
  assert.equal(led.accounts[0].in, 5000);
  assert.equal(led.accounts[0].out, 5000);
  assert.equal(led.accounts[0].moves, 2, 'السند العكسي حركة، مش صفر حركة');
});

t('الخزنة والفاتورة والتحصيل متفقين', () => {
  const led = treasuryLedger(settings, { payments: [pay, rev] });
  assert.equal(led.total, 0);
  assert.equal(paidFromDocs('inv1', [pay, rev]), 0);
});

t('سجل الحركة فيه سطرين والرصيد بيقفل على صفر', () => {
  const mv = treasuryMoves(settings, { payments: [pay, rev] }, 'acc1');
  const lines = mv.rows.filter((r) => !r.opening);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].in, 5000);
  assert.equal(lines[1].out, 5000);
  assert.equal(mv.closing, 0);
  assert.equal(mv.rows[mv.rows.length - 1].balance, 0);
});

t('سند عكسي لوحده من غير دفعة: رصيد سالب مش صفر متجاهل', () => {
  const led = treasuryLedger(settings, { payments: [rev] });
  assert.equal(led.total, -5000, 'الخزنة بتقول الحقيقة حتى لو بالسالب');
});

t('المصروف لسه بيطلع زي ما هو (مش اتغير)', () => {
  const led = treasuryLedger(settings, { payments: [pay], expenses: [{ accountId: 'acc1', amount: 1200, date: '2026-12-11' }] });
  assert.equal(led.total, 3800);
  assert.equal(led.accounts[0].out, 1200);
});

console.log(`\n✓ ${pass} اختبار ناجح (الخزنة والسند العكسي)`);
