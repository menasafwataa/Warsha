// لوحة القيادة ما تجمعش عملتين: البطاقات المالية إما لكل عملة لوحدها أو «أكتر من عملة».
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { dashboardData } from '../dashboard.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const helpers = {
  deliveryRisk: () => ({ totals: {} }), agingReport: () => ({ totals: { total: 999 } }),
  monthlyReport: (e) => ({ total: (e || []).reduce((a, x) => a + Number(x.amount || 0), 0) }),
  remakeReport: () => ({ totals: { cost: 40 } }), benchBoard: () => ({ totals: {} })
};
const base = { settings: { currency: 'EGP' }, invoices: [], remakes: [] };

ok('عملة واحدة: الأرقام زي الأول', () => {
  const d = dashboardData({ ...base, payments: [{ date: '2026-12-01', amount: 100, currency: 'EGP' }], expenses: [{ date: '2026-12-02', amount: 30, currency: 'EGP' }] }, helpers, { month: '2026-12' });
  const c = d.cards.find((x) => x.key === 'collected');
  assert.equal(c.value, 100);
  assert.equal(c.parts, null);
  assert.equal(d.cards.find((x) => x.key === 'due').value, 999);
});

ok('أكتر من عملة: التحصيل لكل عملة، والمصاريف لكل عملة', () => {
  const d = dashboardData({ ...base,
    payments: [{ date: '2026-12-01', amount: 100, currency: 'EGP' }, { date: '2026-12-02', amount: 50, currency: 'USD' }],
    expenses: [{ date: '2026-12-03', amount: 30, currency: 'EGP' }, { date: '2026-12-04', amount: 20, currency: 'USD' }]
  }, helpers, { month: '2026-12' });
  const c = d.cards.find((x) => x.key === 'collected');
  assert.equal(c.value, null, 'التحصيل اتجمع في رقم واحد');
  assert.deepEqual(c.parts.map((p) => [p.currency, p.value]).sort(), [['EGP', 100], ['USD', 50]]);
  const e = d.cards.find((x) => x.key === 'expenses');
  assert.equal(e.value, null);
  assert.deepEqual(e.parts.map((p) => [p.currency, p.value]).sort(), [['EGP', 30], ['USD', 20]]);
});

ok('البطاقات اللي مش بتتقسم بتتعلم «أكتر من عملة» مش رقم مجموع', () => {
  const d = dashboardData({ ...base,
    payments: [{ date: '2026-12-01', amount: 100, currency: 'USD' }],
    invoices: [{ id: 'i1', currency: 'EGP', total: 10 }]
  }, helpers, { month: '2026-12' });
  for (const k of ['due', 'profit', 'remake']) {
    const c = d.cards.find((x) => x.key === k);
    assert.equal(c.value, null, k + ' لسه بيرقم مجموع');
    assert.equal(c.mixed, true, k + ' مش متعلّم');
  }
});

ok('اللوحة بتعرض كل عملة بسطرها', () => {
  // v702: عملة واحدة = الرقم لوحده والرمز مرة واحدة؛ أكتر من عملة = الرمز جنب كل رقم
  assert.ok(/const oneCur = codes\.length === 1/.test(src), 'مفيش تمييز بين عملة واحدة وأكتر');
  assert.ok(/egpIn\(\{ currency: x\.currency \}, x\.value\)/.test(src), 'العملات المختلفة مش بعملة صفها');
  assert.ok(/t\('dash\.mixed'\)/.test(src), 'مفيش علامة «أكتر من عملة»');
});

console.log(`\n✓ ${pass} اختبار ناجح (لوحة القيادة بعملاتها)`);
