// لوحة القيادة كانت بتحسب الشيك المعلّق «محصّل»
import assert from 'node:assert/strict';
import { dashboardData } from '../dashboard.js';

const state = {
  settings: { currency: 'EGP' },
  orders: [], invoices: [], expenses: [], remakes: [], offcuts: [], scans: [],
  payments: [
    { id: 'p1', date: '2026-12-10', amount: 3000, currency: 'EGP', method: 'cash' },
    { id: 'p2', date: '2026-12-11', amount: 700, currency: 'EGP', method: 'cheque', chequeStatus: 'pending' }
  ]
};
const helpers = {
  deliveryRisk: () => ({ totals: { all: 0, done: 0, late: 0, atRisk: 0 } }),
  stockBalances: [], lowStock: () => [], agingReport: () => ({ totals: { total: 0 }, customers: [], rows: [] }),
  monthlyReport: () => ({ total: 0 }), salesReport: () => null,
  benchBoard: () => ({ totals: { scansToday: 0 } }), remakeReport: () => ({ totals: { cost: 0 } })
};
const d = dashboardData(state, helpers, { today: '2026-12-19', month: '2026-12' });
const card = (k) => d.cards.find((c) => c.key === k);
assert.equal(card('collected').value, 3000, 'المحصّل = النقدي بس، مش الشيك المعلّق');
// السطر بعملة الشيك نفسه (مفيش تحويل ولا تسمية بعملة الورشة)
const pend = card('pendingCheques');
assert.ok(pend, 'فيه سطر تحت التحصيل');
assert.deepEqual(pend.parts, [{ currency: 'EGP', value: 700 }], 'الشيك المعلّق بعملته');

// بعد ما الشيك يتحصّل: المحصّل يزيد و«تحت التحصيل» يختفي
const paid = { ...state, payments: [state.payments[0], { ...state.payments[1], chequeStatus: 'collected' }] };
const d2 = dashboardData(paid, helpers, { today: '2026-12-19', month: '2026-12' });
assert.equal(d2.cards.find((c) => c.key === 'collected').value, 3700, 'بعد التحصيل الرقم بيزيد');
assert.equal(d2.cards.find((c) => c.key === 'pendingCheques'), undefined, 'ومفيش سطر تحت التحصيل');

// شيك مرتجع مش محصّل
const bounced = { ...state, payments: [state.payments[0], { ...state.payments[1], chequeStatus: 'bounced' }] };
const d3 = dashboardData(bounced, helpers, { today: '2026-12-19', month: '2026-12' });
assert.equal(d3.cards.find((c) => c.key === 'collected').value, 3000);

console.log('\n✓ 6 اختبار ناجح (الشيك المعلّق في لوحة القيادة)\n');
