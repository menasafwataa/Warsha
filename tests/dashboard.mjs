// اختبارات لوحة القيادة
import assert from 'node:assert/strict';
import { dashboardData } from '../dashboard.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const state = {
  settings: {},
  orders: [{ id: 'o1' }, { id: 'o2' }],
  payments: [{ id: 'p1', date: '2026-12-03', amount: 1000 }, { id: 'p2', date: '2026-11-03', amount: 500 }],
  expenses: [],
  offcuts: [{ id: 'f1', usedBy: null }, { id: 'f2', usedBy: 'o9' }]
};

const helpers = {
  deliveryRisk: () => ({ totals: { all: 2, done: 1, late: 1, atRisk: 0 }, late: [{ orderId: 'o1' }], atRisk: [] }),
  stockBalances: [{ profileSystem: 'mac', role: 'frame', barsLeft: 2 }],
  lowStock: () => [{ profileSystem: 'mac', role: 'frame', short: 3 }],
  agingReport: () => ({ totals: { total: 5000 } }),
  monthlyReport: () => ({ total: 800 }),
  salesReport: () => ({ profit: 1200 }),
  benchBoard: () => ({ totals: { scansToday: 4 } }),
  remakeReport: () => ({ totals: { cost: 300 } })
};

t('كل البطاقات موجودة', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  assert.equal(d.cards.length, 11);
  assert.equal(d.month, '2026-12');
});

t('المحصّل بيحسب الشهر بس', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  assert.equal(d.cards.find((c) => c.key === 'collected').value, 1000);
});

t('الأرقام جاية من نفس الدوال', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  assert.equal(d.cards.find((c) => c.key === 'due').value, 5000);
  assert.equal(d.cards.find((c) => c.key === 'profit').value, 1200);
  assert.equal(d.cards.find((c) => c.key === 'scans').value, 4);
  assert.equal(d.cards.find((c) => c.key === 'remake').value, 300);
});

t('الأوامر المفتوحة = الكل − اللي خلص', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  assert.equal(d.cards.find((c) => c.key === 'open').value, 1);
});

t('التنبيهات بتطلع للحاجات اللي محتاجة انتباه', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  const keys = d.alerts.map((a) => a.key);
  assert.ok(keys.includes('late'));
  assert.ok(keys.includes('low'));
  assert.ok(keys.includes('remake'));
  assert.equal(keys.includes('risk'), false);
});

t('البواكي المتاحة بس', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  assert.equal(d.cards.find((c) => c.key === 'offcuts').value, 1);
});

t('من غير دوال = أصفار مش خطأ', () => {
  const d = dashboardData({}, {}, { today: '2026-12-12' });
  assert.equal(d.cards.length, 11);
  assert.equal(d.cards.find((c) => c.key === 'due').value, 0);
  assert.equal(d.alerts.length, 0);
});

t('الربح مش معروف لو مفيش تقرير مبيعات', () => {
  const d = dashboardData({}, {}, { today: '2026-12-12' });
  assert.equal(d.cards.find((c) => c.key === 'profit').value, null);
});

t('كل بطاقة ليها لينك', () => {
  const d = dashboardData(state, helpers, { today: '2026-12-12' });
  assert.ok(d.cards.every((c) => String(c.href).startsWith('#')));
});

console.log(`\n✓ ${pass} اختبار ناجح (لوحة قيادة)`);
