// الشيك كان بيتسجل دفعة عادية ويدخل رصيد البنك فورًا، ومفيش رقم شيك ولا استحقاق ولا حالة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { treasuryLedger, isCheque, chequeStatus, countsInBank, pendingCheques, chequeMigration } from '../treasury.js';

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

console.log(`\n✓ ${pass} اختبار ناجح (الشيكات)`);
