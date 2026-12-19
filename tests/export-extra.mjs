// تصدير Excel: ضريبة وأرباح ومخزون دوري — أرقام من نفس مصادر الشاشات.
import assert from 'node:assert/strict';
import { datasets } from '../export.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const state = {
  invoices: [
    { id: 'i1', number: 1, date: '2026-12-01', customer: { name: 'وليد' }, total: 1140, taxBase: 1000, taxRate: 14, taxAmount: 140 },
    { id: 'i2', number: 2, date: '2026-12-05', customer: { name: 'سامي' }, total: 500 }
  ]
};
const helpers = {
  profitOf: (m) => (m === '2026-12' ? { revenue: 1640, directCost: 900, grossProfit: 740, overhead: { total: 200 }, netProfit: 540 } : null),
  reports: { salesRows: [{ label: '2026-12 — صافي الربح', value: 540 }], taxRows: [{ label: 'الضريبة', value: 140 }], stockRows: [{ label: 'حلق أبيض', opening: null, in: 20, out: 5, closing: 15 }] }
};
const ds = datasets(state, helpers);
const rows = (k) => (ds.find((d) => d.key === k) || {}).rows || [];

ok('ورقة الضريبة موجودة بأرقامها', () => {
  const r = rows('tax');
  assert.equal(r.length, 1);
  assert.equal(r[0].value, 140);
});

ok('ورقة الأرباح فيها الشهر بأرقامه', () => {
  const r = rows('profit');
  assert.equal(r.length, 1);
  assert.equal(r[0].month, '2026-12');
  assert.equal(r[0].revenue, 1640);
  assert.equal(r[0].netProfit, 540);
});

ok('ورقة المخزون الدوري فيها وارد/منصرف/آخر المدة', () => {
  const r = rows('stockPeriod');
  assert.equal(r[0].in, 20);
  assert.equal(r[0].out, 5);
  assert.equal(r[0].closing, 15);
});

ok('من غير مساعدين مفيش ورقة ربح أو مخزون دوري (مش أصفار مزيفة)', () => {
  const d2 = datasets(state);
  assert.equal(d2.some((d) => d.key === 'profit'), false);
  assert.equal(d2.some((d) => d.key === 'stockPeriod'), false);
  assert.equal(d2.some((d) => d.key === 'tax'), false);
});

console.log(`\n✓ ${pass} اختبار ناجح (تصدير إضافي)`);
