// البدائل: نسخ من نفس التصميم، مقارنة جنب بعض، وواحد بس معتمد.
import assert from 'node:assert/strict';
import { altGroupOf, altSiblings, makeAlternative, approveAlternative, approvedAlternative, compareAlternatives, comparisonPaperRows } from '../design-alts.js';
import { newDesign, syncDesignUnits, touchDesign } from '../designs.js';
import { placeUnit } from '../rooms.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };
const S = DEFAULT_SETTINGS;

const base = () => {
  const d = newDesign({ name: 'مطبخ النور', widthCm: 400, heightCm: 300 });
  const p = placeUnit(d.room.walls[0], { kind: 'base', widthCm: 60, offsetCm: 20 });
  d.room.walls = d.room.walls.map((w) => (w.id === d.room.walls[0].id ? p.wall : w));
  d.units = syncDesignUnits(d, S);
  d.pricing = { pricePerM2: 5500, priceByType: {}, extras: [] };
  return touchDesign(d, S);
};

const d1 = base();
const d2 = makeAlternative(d1, { index: 2 });
const d3 = makeAlternative(d1, { index: 3 });

t('التصميم الأصلي مجموعته نفسه', () => assert.equal(altGroupOf(d1), d1.id));
t('البديل بياخد نفس المجموعة', () => assert.equal(altGroupOf(d2), d1.id));
t('البديل رقم جديد', () => { assert.notEqual(d2.id, d1.id); assert.notEqual(d2.id, d3.id); });
t('البديل اسمه بديل ٢', () => assert.equal(d2.altName, 'بديل 2'));
t('البديل مستقل عن الأصل في الوحدات', () => {
  d2.units[0].widthCm = 200;
  assert.equal(d1.units[0].widthCm, 60);
});
t('البديل مش واخد أمر الشغل بتاع الأصل', () => { assert.equal(d2.orderId, null); assert.equal(d2.approved, false); });

// البديل التالت أكبر: نفس الأوضة بس الوحدة أعرض — عشان المقارنة تفرق
d3.room.walls[0].placed[0].widthCm = 120;
const all = [d1, d2, d3];
t('المجموعة فيها التلاتة', () => assert.equal(altSiblings(all, d2).length, 3));
t('تصميم من برّه المجموعة مش داخل', () => {
  const other = base();
  assert.equal(altSiblings([...all, other], d2).length, 3);
});

const afterApprove = approveAlternative(all, d2.id);
t('المعتمد واحد بس', () => {
  assert.equal(afterApprove.filter((d) => d.approved).length, 1);
  assert.equal(afterApprove.find((d) => d.approved).id, d2.id);
});
t('المعتمد بيتلاقى', () => assert.equal(approvedAlternative(afterApprove, d1).id, d2.id));
t('لو محدش معتمد، أول واحد', () => assert.equal(approvedAlternative(all, d1).id, d1.id));
t('الاعتماد مبيغيّرش التصاميم التانية', () => {
  const again = approveAlternative(afterApprove, d3.id);
  assert.equal(again.filter((d) => d.approved).length, 1);
  assert.equal(again.find((d) => d.approved).id, d3.id);
});

const cmp = compareAlternatives(afterApprove, d1, S);
t('المقارنة فيها صف لكل بديل', () => assert.equal(cmp.rows.length, 3));
t('الفرق محسوب عن أول بديل', () => {
  assert.equal(cmp.rows[0].diffTotal, 0);
  assert.equal(cmp.rows[0].diffArea, 0);
});
t('السعر بيطلع من نفس حساب التصميم', () => {
  const row = cmp.rows.find((r) => r.id === d2.id);
  assert.ok(row.total == null || row.total > 0);
});
t('المساحة بالوحدات', () => assert.ok(cmp.rows[0].unitsArea > 0));
t('الأرخص معلّم والأغلى مش معلّم', () => {
  assert.ok(cmp.rows.find((r) => r.id === d1.id).isCheapest);
  assert.equal(cmp.rows.find((r) => r.id === d3.id).isCheapest, false);
});
t('البديل الأكبر أغلى ومساحته أكبر', () => {
  const big = cmp.rows.find((r) => r.id === d3.id);
  const small = cmp.rows.find((r) => r.id === d1.id);
  assert.ok(big.unitsArea > small.unitsArea);
  assert.ok(big.total > small.total);
  assert.ok(big.diffTotal > 0);
  assert.ok(big.diffArea > 0);
});
t('الاسم والاعتماد في الصف', () => {
  const row = cmp.rows.find((r) => r.id === d2.id);
  assert.equal(row.approved, true);
  assert.equal(row.name, 'بديل 2');
});

// تصميم من غير سعر: الرقم بيبقى «مش معروف»، مش ٠
const free = { ...d1, id: 'd_free', altGroup: d1.id, altName: 'بديل فاضي', pricing: { pricePerM2: null, priceByType: {}, extras: [] } };
const cmp2 = compareAlternatives([d1, free], d1, { ...S, pricePerM2: null, defaultPricePerM2: null });
t('السعر الناقص مش صفر', () => {
  const row = cmp2.rows.find((r) => r.id === 'd_free');
  assert.equal(row.total === 0, false);
});

t('صفوف الورق بنفس أرقام الشاشة', () => {
  const rows = comparisonPaperRows(cmp, { arDigits: (n) => String(n), egp: (n) => `${n} ج`, m2Label: 'م²' });
  assert.equal(rows.length, 3);
  assert.ok(rows[1].cells[0].includes('بديل 2'));
  assert.ok(rows.find((r) => r.cells[0].includes('✓')));
});

console.log(`${pass} اختبار ناجح (بدائل التصميم)`);
