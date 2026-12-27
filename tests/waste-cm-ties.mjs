// تقرير الهالك: رقم الإجمالي = مجموع سطوره، وسطر الأمر = مجموع سطور قطاعاته
import assert from 'node:assert/strict';
import { wasteReport } from '../waste.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

// قطاعين في أمر واحد: الهالك 565 مم + 19.6 مم = 584.6 مم.
// التقريب سطر سطر: 57 + 2 = 59. التقريب مرة واحدة: 58.46 → 58. لازم يبقى 59 في الاتنين.
const rows = [{
  orderId: 'o1', label: 'أمر 1', date: '2026-12-26',
  groups: [
    { profileSystem: 'mac', color: 'أبيض', bars: [{ usableMm: 3000, cutMm: 2435, offcutUsableMm: 0 }] },
    { profileSystem: 'ps', color: 'أبيض', bars: [{ usableMm: 3000, cutMm: 2980.4, offcutUsableMm: 0 }] }
  ]
}];

t('سطر الأمر = مجموع سطور قطاعاته المقرّبة (٥٧ + ٢ = ٥٩)', () => {
  const rep = wasteReport(rows);
  assert.equal(Math.round(rep.totals.wasteMm / 10), 58, 'التقريب مرة واحدة كان بيطلع ٥٨ — ده أصل العيب');
  assert.equal(rep.byOrder[0].wasteCm, 59);
  const groupsCm = rep.groups.reduce((s, g) => s + g.wasteCm, 0);
  assert.equal(groupsCm, 59);
});

t('الإجمالي المعروض = مجموع سطور الأوامر', () => {
  const two = [rows[0], { ...rows[0], orderId: 'o2', label: 'أمر 2' }];
  const rep = wasteReport(two);
  const shown = rep.groups.reduce((s, g) => s + g.wasteCm, 0);
  const orders = rep.byOrder.reduce((s, o) => s + o.wasteCm, 0);
  assert.equal(shown, orders);
  assert.equal(orders, 118);
});

t('أمر من غير أعواد = صفر سم مش رقم مخترع', () => {
  const rep = wasteReport([{ orderId: 'o3', label: 'أمر 3', date: '2026-12-26', groups: [] }]);
  assert.equal(rep.byOrder[0].wasteCm, 0);
  assert.equal(rep.totals.wasteMm, 0);
});

t('الفلترة بالفترة بتشيل الأمر بره الفترة', () => {
  const rep = wasteReport(rows, { from: '2026-12-27', to: '2026-12-31' });
  assert.equal(rep.byOrder.length, 0);
  assert.equal(rep.totals.orders, 0);
});

console.log(`waste-cm-ties: ${pass} ناجح`);
