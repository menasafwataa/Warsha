// اختبارات تقرير الهالك
import assert from 'node:assert/strict';
import { wasteFromCut, wasteReport } from '../waste.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('هالك من نتيجة قص', () => {
  const cut = { bars: [
    { usableMm: 5900, cutMm: 5000, offcutUsableMm: 800 },
    { usableMm: 5900, cutMm: 5500, offcutUsableMm: 200 }
  ] };
  const w = wasteFromCut(cut);
  assert.equal(w.bars, 2);
  assert.equal(w.usedMm, 11800);
  assert.equal(w.cutMm, 10500);
  assert.equal(w.reusableMm, 1000); // ٨٠٠ + ٢٠٠
  assert.equal(w.wasteMm, 300); // 11800 − 10500 − 1000
});

t('النسبة من طول الأعواد', () => {
  const w = wasteFromCut({ bars: [{ usableMm: 1000, cutMm: 800, offcutUsableMm: 0 }] });
  assert.equal(w.wastePct, 20);
});

t('البواقي الصالحة مش هالك', () => {
  const w = wasteFromCut({ bars: [{ usableMm: 1000, cutMm: 600, offcutUsableMm: 400 }] });
  assert.equal(w.wasteMm, 0);
  assert.equal(w.reusablePct, 40);
});

t('قص فاضي = أصفار', () => {
  const w = wasteFromCut({});
  assert.equal(w.wasteMm, 0);
  assert.equal(w.wastePct, 0);
});

const rows = [
  { orderId: 'o1', label: 'أمر ١', date: '2026-12-05', groups: [
    { profileSystem: 'mac', color: 'أبيض', bars: [{ usableMm: 5900, cutMm: 5000, offcutUsableMm: 800 }] }
  ] },
  { orderId: 'o2', label: 'أمر ٢', date: '2026-12-10', groups: [
    { profileSystem: 'mac', color: 'أبيض', bars: [{ usableMm: 5900, cutMm: 5400, offcutUsableMm: 300 }] },
    { profileSystem: 'mac', color: 'خشبي', bars: [{ usableMm: 5900, cutMm: 5200, offcutUsableMm: 0 }] }
  ] },
  { orderId: 'o3', label: 'أمر ٣', date: '2026-11-01', groups: [
    { profileSystem: 'mac', color: 'أبيض', bars: [{ usableMm: 5900, cutMm: 4000, offcutUsableMm: 1900 }] }
  ] }
];

t('تقرير بالأمر مرتب بالأسوأ', () => {
  const rep = wasteReport(rows, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(rep.byOrder.length, 2);
  assert.equal(rep.byOrder[0].orderId, 'o2'); // ٧٠٠ هالك مقابل ١٠٠
});

t('التجميع بالقطاع واللون', () => {
  const rep = wasteReport(rows, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(rep.groups.length, 2);
  const wood = rep.groups.find((g) => g.color === 'خشبي');
  assert.equal(wood.wasteMm, 700);
  assert.equal(wood.wastePct, 11.86);
});

t('الإجماليات بتحترم الفترة', () => {
  const rep = wasteReport(rows, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(rep.totals.orders, 2);
  assert.equal(rep.totals.wasteMm, 1000);
  assert.equal(rep.totals.bars, 3);
});

t('من غير فترة = كل الأوامر', () => {
  const rep = wasteReport(rows, {});
  assert.equal(rep.totals.orders, 3);
});

t('تقرير فاضي', () => {
  const rep = wasteReport([], {});
  assert.equal(rep.byOrder.length, 0);
  assert.equal(rep.totals.wasteMm, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (تقرير هالك)`);
