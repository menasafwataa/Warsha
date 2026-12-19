// الشيك المعلّق مش فلوس في أي شاشة: لا مدفوع على الفاتورة، ولا في التحصيل، ولا في التقارير.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { paidFromDocs, isPendingCheque, chequeNotCash } from '../invoice.js';
import { rangeReport } from '../reports.js';
import { collectionsByMethod } from '../payments.js';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const pend = { id: 'p1', invoiceId: 'i1', amount: 500, method: 'cheque', chequeStatus: 'pending', date: '2026-12-01', currency: 'EGP' };
const coll = { id: 'p2', invoiceId: 'i1', amount: 300, method: 'cheque', chequeStatus: 'collected', date: '2026-12-02', currency: 'EGP' };
const old = { id: 'p3', invoiceId: 'i1', amount: 200, method: 'cheque', date: '2026-12-03', currency: 'EGP' }; // قديم بلا حالة = محصّل

ok('المعلّق مش مدفوع، والمحصّل والقديم مدفوعين', () => {
  assert.equal(paidFromDocs('i1', [pend]), 0);
  assert.equal(paidFromDocs('i1', [coll, old]), 500);
  assert.equal(isPendingCheque(pend), true);
  assert.equal(chequeNotCash(coll), false);
});

ok('التحصيل ما بيشملش المعلّق، وبيتجمع لوحده', () => {
  const c = collectionsByMethod([pend, coll], {}, {});
  assert.equal(c.total, 300);
  assert.equal(c.pendingCheques, 500);
});

ok('التقرير: التحصيل بدون المعلّق + رقم معلّق لوحده', () => {
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, { payments: [pend, coll], baseCurrency: 'EGP' });
  assert.equal(r.collections, 300);
  assert.equal(r.pendingCheques, 500);
});

ok('الفاتورة بتقول «شيك معلّق» في سطر لوحده', () => {
  assert.ok(/inv\.pendingChequeLine/.test(app), 'مفيش سطر الشيك المعلّق');
  assert.ok(/col\.pendingCheques/.test(app), 'شاشة التحصيل مش بتفصل المعلّق');
});

console.log(`\n✓ ${pass} اختبار ناجح (الشيك المعلّق مش مدفوع)`);
