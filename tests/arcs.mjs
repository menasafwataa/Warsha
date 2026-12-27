// اختبارات الأقواس والدورانات
import assert from 'node:assert/strict';
import { arcFromChord, arcFromRadiusAngle, cutAnglesForArc, rollingLength, checkCurvedGlass, archUnit, rollDisplayCm } from '../arcs.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('نص دايرة: الوتر = القطر والارتفاع = نصف القطر', () => {
  const a = arcFromChord(2000, 1000); // قطر ٢٠٠٠ → r = ١٠٠٠
  assert.equal(a.radiusMm, 1000);
  assert.equal(a.angleDeg, 180);
  assert.equal(a.arcLengthMm, 3141.59); // π × 1000
});

t('قوس صغير: الوتر ١٠٠٠ والارتفاع ١٠٠', () => {
  const a = arcFromChord(1000, 100);
  // r = (1000000/4 + 10000) / 200 = (250000+10000)/200 = 1300
  assert.equal(a.radiusMm, 1300);
  assert.ok(a.angleDeg > 40 && a.angleDeg < 50);
  assert.ok(a.arcLengthMm > 1000 && a.arcLengthMm < 1100);
});

t('مدخلات غلط', () => {
  assert.equal(arcFromChord(0, 100).ok, false);
  assert.equal(arcFromChord(1000, 0).ok, false);
});

t('قوس من نصف قطر وزاوية', () => {
  const a = arcFromRadiusAngle(1000, 90);
  assert.equal(a.arcLengthMm, 1570.8); // ١٠٠٠ × π/2
  assert.equal(a.chordMm, 1414.21);
});

t('زاوية ٣٦٠ مرفوضة', () => {
  assert.equal(arcFromRadiusAngle(1000, 360).ok, false);
});

t('زوايا القص: نص الزاوية على كل طرف', () => {
  const c = cutAnglesForArc(180, 2);
  assert.equal(c.anglePerPieceDeg, 90);
  assert.equal(c.cutEachEndDeg, 45);
});

t('قوس ٩٠ درجة على ٣ قطع', () => {
  const c = cutAnglesForArc(90, 3);
  assert.equal(c.anglePerPieceDeg, 30);
  assert.equal(c.cutEachEndDeg, 15);
});

t('طول الدرفلة بالهالك والأطراف', () => {
  const r = rollingLength(3000, { rolling: { wastePct: 10, endsMm: 50 } });
  assert.equal(r.wasteMm, 300);
  assert.equal(r.neededMm, 3350);
});

t('هدر الدرفلة مش متسجل = الطول مش محسوب', () => {
  const r = rollingLength(3000, {});
  assert.equal(r.neededMm, null);
  assert.match(r.note, /مش متسجلة/);
});

t('زجاج منحني من غير حدود = مش معروف', () => {
  const g = checkCurvedGlass({ radiusMm: 1500, thicknessMm: 6 }, {});
  assert.equal(g.ok, null);
  assert.equal(g.unknown, true);
  assert.match(g.reason, /مش متسجلة/);
});

t('زجاج جوه الحدود', () => {
  const g = checkCurvedGlass({ radiusMm: 1500, thicknessMm: 6 }, { curvedGlass: { minRadiusMm: 1000, maxThicknessMm: 8 } });
  assert.equal(g.ok, true);
  assert.equal(g.checks.length, 2);
});

t('زجاج بره الحدود', () => {
  const g = checkCurvedGlass({ radiusMm: 500, thicknessMm: 10 }, { curvedGlass: { minRadiusMm: 1000, maxThicknessMm: 8 } });
  assert.equal(g.ok, false);
  assert.equal(g.checks.filter((c) => !c.pass).length, 2);
});

t('حساب كامل لفتحة مقوّسة', () => {
  const u = archUnit({ W: 2000, H: 1000, pieces: 2, glassThicknessMm: 6 }, { rolling: { wastePct: 5 }, curvedGlass: { minRadiusMm: 800 } });
  assert.equal(u.ok, true);
  assert.equal(u.arc.radiusMm, 1000);
  assert.equal(u.cut.cutEachEndDeg, 45);
  assert.equal(u.perPieceArcMm, 1570.8);
  assert.ok(u.roll.neededMm > u.arc.arcLengthMm);
  assert.equal(u.glass.ok, true);
});

t('أرقام القطاع المطلوب بتتجمع من سطورها', () => {
  // القوس ٢٣١٤.٩ مم + هدر ١٠٪ = ٢٥٤٦.٣٩ مم. التقريب لوحده كان بيطلّع ٢٥٥ والسطور تجمع ٢٥٤.
  const roll = rollingLength(2314.9, { rolling: { wastePct: 10, endsMm: 0 } });
  const rc = rollDisplayCm(roll);
  assert.equal(rc.arc, 231);
  assert.equal(rc.waste, 23);
  assert.equal(rc.total, rc.arc + rc.waste + rc.ends);
  assert.equal(rc.total, 254);
});

t('القطاع المطلوب بيطابق المجموع في حالة عادية', () => {
  const roll = rollingLength(2318.24, { rolling: { wastePct: 10, endsMm: 50 } });
  const rc = rollDisplayCm(roll);
  assert.deepEqual(rc, { arc: 232, waste: 23, ends: 5, total: 260 });
});

console.log(`\n✓ ${pass} اختبار ناجح (أقواس ودورانات)`);
