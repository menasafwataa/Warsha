// P0 إلزامي: الترحيل idempotent — تشغّله مرتين على نفس البيانات = نفس الأرقام بالظبط.
// الأرقام المرجعية من دفتر مينا: ١٢ فاتورة شراء بإجمالي ١٠٨٬٨٠٠، و١١ حركة موردين.
import assert from 'node:assert/strict';
import {
  planSupplierMoveMigration, applySupplierMoveMigration, duplicatePurchaseRepairPlan, applyDuplicatePurchaseRepair
} from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const total = (list) => Math.round(list.reduce((a, p) => a + (Number(p.amount) || 0), 0) * 100) / 100;

// ١٢ فاتورة زي ما هي في الدفتر: من غير حقل currency، والتاريخ معاه وقت
const invoices = Array.from({ length: 12 }, (_, i) => ({
  id: 'pinv' + i, supplierId: 's' + (i % 3), number: i + 1,
  date: `2026-11-${String(i + 1).padStart(2, '0')}T00:00:00.000Z`,
  amount: i === 0 ? 20800 : 8000, lines: [], bars: 0
}));
// ١١ حركة موردين لنفس المشتريات
const moves = invoices.slice(0, 11).map((p, i) => ({
  id: 'm' + i, kind: 'purchase', supplierId: p.supplierId,
  date: p.date.slice(0, 10), amount: p.amount, currency: 'EGP'
}));

const runOnce = (state) => {
  const res = applySupplierMoveMigration({ supplierMoves: state.moves, purchases: state.purchases }, { workshopId: 'ws', currency: 'EGP' });
  return {
    moves: state.moves.map((m) => (res.updated.find((u) => u.id === m.id) || m)),
    purchases: [...state.purchases, ...res.created],
    created: res.count
  };
};

ok('تشغيل الترحيل مرة واحدة: مفيش فاتورة جديدة (كلها متغطية)', () => {
  const res = applySupplierMoveMigration({ supplierMoves: moves, purchases: invoices }, { workshopId: 'ws', currency: 'EGP' });
  assert.equal(res.count, 0, 'اتعملت ' + res.count + ' فاتورة');
  assert.equal(invoices.length, 12);
  assert.equal(total(invoices), 108800);
});

ok('تشغيل مرتين متتاليتين: نفس العدد ونفس الإجمالي بالظبط', () => {
  let st = { moves, purchases: invoices };
  const first = runOnce(st);
  st = { moves: first.moves, purchases: first.purchases };
  const second = runOnce(st);
  assert.equal(second.created, 0, 'التشغيل التاني عمل ' + second.created + ' فاتورة');
  assert.equal(st.purchases.length, 12);
  assert.equal(total(st.purchases), 108800);
});

ok('١٠ تشغيلات متتالية: لسه ١٢ و١٠٨٬٨٠٠', () => {
  let st = { moves, purchases: invoices };
  for (let i = 0; i < 10; i += 1) {
    const r = runOnce(st);
    st = { moves: r.moves, purchases: r.purchases };
  }
  assert.equal(st.purchases.length, 12);
  assert.equal(total(st.purchases), 108800);
});

ok('حركة من غير فاتورة: تتعمل مرة واحدة بس مهما شغّلت', () => {
  const one = [{ id: 'mx', kind: 'purchase', supplierId: 's9', date: '2026-11-20', amount: 5000, currency: 'EGP' }];
  let st = { moves: one, purchases: [] };
  for (let i = 0; i < 3; i += 1) {
    const r = runOnce(st);
    st = { moves: r.moves, purchases: r.purchases };
  }
  assert.equal(st.purchases.length, 1);
  assert.equal(total(st.purchases), 5000);
});

ok('الحالة المتضاعفة (٢٣) بترجع ١٢ بعد الإصلاح، والإصلاح نفسه idempotent', () => {
  // النسخ اللي الترحيل عملها: نسخة لكل حركة مربوطة بفاتورة أصلية (نفس المورد واليوم والمبلغ).
  // على دفتر مينا الإجمالي كان ١٠٨٬٨٠٠ ← ٢١٩٬٦٠٠ لأن مبالغ الحركات كانت مختلفة شوية
  // عن الفواتير؛ المهم اللي بنختبره: الإصلاح بيرجّع العدد والإجمالي الأصليين.
  const dupes = invoices.slice(0, 11).map((p, i) => ({
    id: 'dupe' + i, supplierId: p.supplierId, date: p.date.slice(0, 10), amount: p.amount,
    currency: 'EGP', source: 'supplier-move', moveId: 'm' + i, lines: [], bars: 0
  }));
  const all = [...invoices, ...dupes];
  assert.equal(all.length, 23);
  const plan = duplicatePurchaseRepairPlan({ purchases: all });
  assert.equal(plan.count, 11);
  const res = applyDuplicatePurchaseRepair(plan, all);
  assert.equal(res.kept.length, 12);
  assert.equal(total(res.kept), 108800);
  // تشغيل الإصلاح تاني: مفيش حاجة تتشال
  assert.equal(duplicatePurchaseRepairPlan({ purchases: res.kept }).count, 0);
});

ok('كل فاتورة اتشالت بيتسجل سطرها (id · رقم · مورد · تاريخ · مبلغ)', () => {
  const dupes = moves.map((m, i) => ({
    id: 'dupe' + i, supplierId: m.supplierId, date: m.date, amount: m.amount,
    currency: 'EGP', source: 'supplier-move', moveId: m.id, number: 100 + i, lines: [], bars: 0
  }));
  const plan = duplicatePurchaseRepairPlan({ purchases: [...invoices, ...dupes] });
  const res = applyDuplicatePurchaseRepair(plan, [...invoices, ...dupes]);
  const logged = res.removed.map((p) => ({ id: p.id, number: p.number, supplierId: p.supplierId, date: p.date, amount: p.amount }));
  assert.equal(logged.length, 11);
  assert.ok(logged.every((l) => l.id && l.supplierId && l.date && l.amount > 0));
  assert.equal(logged.reduce((a, l) => a + l.amount, 0), 100800);
});

console.log(`\n✓ ${pass} اختبار ناجح (P0 — ترحيل idempotent)`);
