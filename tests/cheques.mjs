// الشيك كان بيتسجل دفعة عادية ويدخل رصيد البنك فورًا، ومفيش رقم شيك ولا استحقاق ولا حالة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { treasuryLedger, isCheque, chequeStatus, countsInBank, pendingCheques, chequeMigration } from '../treasury.js';
import { paidFromDocs, withDocumentedPaid } from '../invoice.js';
import { collectionsByMethod } from '../payments.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const settings = { treasury: { accounts: [{ id: 'cash1', name: 'الخزنة', kind: 'cash', opening: 0 }, { id: 'bank1', name: 'البنك', kind: 'bank', opening: 0 }] } };

ok('الشيك المعلّق ما بيدخلش رصيد البنك', () => {
  const docs = { payments: [{ id: 'p1', method: 'cheque', chequeStatus: 'pending', accountId: 'bank1', amount: 1000, date: '2026-12-19' }] };
  const l = treasuryLedger(settings, docs);
  assert.equal(l.accounts.find((a) => a.id === 'bank1').balance, 0, 'الشيك المعلّق دخل البنك');
  assert.equal(l.cheques.pendingCount, 1);
  assert.equal(l.cheques.pendingTotal, 1000);
});

ok('لما يتحصّل بيدخل', () => {
  const docs = { payments: [{ id: 'p1', method: 'cheque', chequeStatus: 'collected', accountId: 'bank1', amount: 1000, date: '2026-12-19' }] };
  assert.equal(treasuryLedger(settings, docs).accounts.find((a) => a.id === 'bank1').balance, 1000);
});

ok('المرتجع ما بيدخلش', () => {
  const docs = { payments: [{ id: 'p1', method: 'cheque', chequeStatus: 'bounced', accountId: 'bank1', amount: 1000, date: '2026-12-19' }] };
  assert.equal(treasuryLedger(settings, docs).accounts.find((a) => a.id === 'bank1').balance, 0);
});

ok('الشيك القديم من غير حالة = محصّل (ما نغيّرش رصيد قديم)', () => {
  const old = { id: 'p0', method: 'cheque', accountId: 'bank1', amount: 500, date: '2026-11-01' };
  assert.equal(chequeStatus(old), 'collected');
  assert.equal(countsInBank(old), true);
  assert.equal(chequeMigration([old]).length, 1);
});

ok('الدفعة النقدية مش شيك', () => {
  assert.equal(isCheque({ method: 'cash' }), false);
  assert.equal(countsInBank({ method: 'cash', amount: 5 }), true);
  assert.deepEqual(pendingCheques([{ method: 'cash' }]), []);
});

ok('فورم التحصيل فيه رقم الشيك والاستحقاق، والشيك بيتسجل معلّق', () => {
  assert.ok(/id="payChequeNo"/.test(src), 'مفيش خانة رقم الشيك');
  assert.ok(/id="payChequeDue"/.test(src), 'مفيش خانة الاستحقاق');
  assert.ok(/rec\.chequeStatus = 'pending';/.test(src), 'الشيك مش بيتسجل معلّق');
});

ok('الخزنة فيها أزرار «محصّل» و«مرتجع»', () => {
  assert.ok(/data-cheque-ok=/.test(src) && /data-cheque-no=/.test(src), 'مفيش أزرار تغيير الحالة');
  assert.ok(/chequeStatus = status;/.test(src), 'الحالة مش بتتحفظ');
});

ok('ترحيل الشيكات القديمة بيشتغل عند فتح البرنامج', () => {
  assert.ok(/await ensureChequeStatus\(\)/.test(src), 'الترحيل مش موصول');
});

ok('الشيك المرتجع ما يتحسبش مدفوع على الفاتورة', () => {
  const payments = [
    { id: 'p1', invoiceId: 'inv1', method: 'cash', amount: 1000 },
    { id: 'p2', invoiceId: 'inv1', method: 'cheque', chequeStatus: 'bounced', amount: 500 }
  ];
  assert.equal(paidFromDocs('inv1', payments), 1000, 'الشيك المرتجع لسه بيتحسب مدفوع');
  const inv = withDocumentedPaid({ id: 'inv1', total: 2000 }, payments, []);
  assert.equal(inv.paid, 1000);
  assert.equal(inv.remaining, 1000);
});

// قرار مينا (١٩ ديسمبر): الشيك المعلّق مش فلوس في أي شاشة — لا مدفوع على الفاتورة
// ولا تحصيل. بيتحوّل فلوس لما يتحصّل بس.
ok('الشيك المعلّق مش مدفوع ومش في البنك', () => {
  const payments = [{ id: 'p1', invoiceId: 'inv1', method: 'cheque', chequeStatus: 'pending', amount: 500 }];
  assert.equal(paidFromDocs('inv1', payments), 0);
  const collected = [{ id: 'p1', invoiceId: 'inv1', method: 'cheque', chequeStatus: 'collected', amount: 500 }];
  assert.equal(paidFromDocs('inv1', collected), 500);
});

ok('التحصيل حسب الطريقة ما بيعدّش الشيك المرتجع', () => {
  const c = collectionsByMethod([
    { method: 'cash', amount: 100 },
    { method: 'cheque', chequeStatus: 'bounced', amount: 900 }
  ], {}, 'all');
  const total = c.rows.reduce((a, r) => a + r.total, 0);
  assert.equal(total, 100, 'الشيك المرتجع داخل التحصيل');
});

ok('«مرتجع» بيسأل الأول', () => {
  assert.ok(/confirmSheet\(t\('chq\.bounceAsk'/.test(src), 'مرتجع من غير تأكيد');
});

ok('الشيك الصادر (سند دفع لمورد) معلّق كمان', () => {
  const docs = { supplierMoves: [{ id: 'm1', kind: 'payment', method: 'cheque', chequeStatus: 'pending', accountId: 'bank1', amount: 500, date: '2026-12-19' }] };
  const l = treasuryLedger(settings, docs);
  assert.equal(l.accounts.find((a) => a.id === 'bank1').balance, 0, 'الشيك الصادر اتخصم قبل ما يتحصّل');
  assert.equal((l.cheques.out || []).length, 1, 'مشيك صادر معلّق مش ظاهر');
  const paid = treasuryLedger(settings, { supplierMoves: [{ id: 'm1', kind: 'payment', method: 'cheque', chequeStatus: 'collected', accountId: 'bank1', amount: 500 }] });
  assert.equal(paid.accounts.find((a) => a.id === 'bank1').balance, -500, 'المحصّل مش بيتخصم');
});

ok('سند الدفع فيه خانة رقم شيك واستحقاق', () => {
  assert.ok(/id="mvChequeNo"/.test(src), 'مفيش رقم شيك في سند الدفع');
  assert.ok(/id="mvChequeDue"/.test(src), 'مفيش تاريخ استحقاق في سند الدفع');
  assert.ok(/rec\.chequeStatus = 'pending';/.test(src), 'الشيك الصادر مش بيتسجل معلّق');
});

ok('الخزنة فيها زرار تحصيل للشيك الصادر', () => {
  assert.ok(/data-out-ok=/.test(src), 'مفيش زرار تحصيل للصادر');
});

console.log(`\n✓ ${pass} اختبار ناجح (الشيكات)`);
