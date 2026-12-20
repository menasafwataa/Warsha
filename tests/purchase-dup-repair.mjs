// الأجهزة اللي استخدمت زر «اعمل الفواتير» قبل إصلاح v593 عندها فواتير شراء مكررة
// (١٢ ← ٢٣، ١٠٨٬٨٠٠ ← ٢١٩٬٦٠٠). التنضيف بيشيل نسخة الترحيل بس.
import assert from 'node:assert/strict';
import { duplicatePurchaseRepairPlan, applyDuplicatePurchaseRepair } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const original = (id, extra = {}) => ({ id, number: 5, supplierId: 's1', date: '2026-12-10', amount: 9000, currency: 'EGP', source: 'delivery', deliveryId: 'd1', ...extra });
const migrated = (id, extra = {}) => ({ id, number: 12, supplierId: 's1', date: '2026-12-10', amount: 9000, currency: 'EGP', source: 'supplier-move', moveId: 'mv1', lines: [], bars: 0, kg: 0, ...extra });

ok('نسخة الترحيل اللي ليها توأم أصلي = مكررة', () => {
  const plan = duplicatePurchaseRepairPlan({ purchases: [original('p1'), migrated('p2')] });
  assert.equal(plan.count, 1);
  assert.equal(plan.total, 9000);
  assert.equal(plan.rows[0].remove.id, 'p2', 'لازم تشيل نسخة الترحيل مش الأصل');
  assert.equal(plan.rows[0].keep.id, 'p1');
});

ok('الفاتورة الأصلية لوحدها مش مكررة', () => {
  assert.equal(duplicatePurchaseRepairPlan({ purchases: [original('p1')] }).count, 0);
});

ok('فاتورة الترحيل من غير توأم مش مكررة (مش بنمسح شغل حقيقي)', () => {
  assert.equal(duplicatePurchaseRepairPlan({ purchases: [migrated('p2')] }).count, 0);
});

ok('مورد أو مبلغ أو تاريخ مختلف = مش تكرار', () => {
  assert.equal(duplicatePurchaseRepairPlan({ purchases: [original('p1'), migrated('p2', { supplierId: 's2' })] }).count, 0);
  assert.equal(duplicatePurchaseRepairPlan({ purchases: [original('p1'), migrated('p2', { amount: 9100 })] }).count, 0);
  assert.equal(duplicatePurchaseRepairPlan({ purchases: [original('p1'), migrated('p2', { date: '2026-12-11' })] }).count, 0);
});

ok('التنفيذ بيرجّع اللي بيتشال واللي بيفضل، والتشغيل التاني صفر', () => {
  const purchases = [original('p1'), migrated('p2'), original('p3', { date: '2026-12-11' })];
  const plan = duplicatePurchaseRepairPlan({ purchases });
  const res = applyDuplicatePurchaseRepair(plan, purchases);
  assert.equal(res.count, 1);
  assert.equal(res.kept.length, 2);
  assert.equal(duplicatePurchaseRepairPlan({ purchases: res.kept }).count, 0, 'التشغيل التاني لسه بيلاقي مكرر');
});

ok('فاتورتين أصليتين متطابقتين مش بيتشال منهم حاجة', () => {
  assert.equal(duplicatePurchaseRepairPlan({ purchases: [original('p1'), original('p2')] }).count, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (تنضيف فواتير الشراء المكررة)`);
