// اختبارات بواقي القص
import assert from 'node:assert/strict';
import { MIN_OFFCUT_MM, minOffcutMm, keepOffcut, offcutsToRecord, usableOffcuts, offerOffcut, offerQueue, markOffcutsUsed, offcutStats } from '../offcuts.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('الحد الافتراضي ٥٠ سم', () => {
  assert.equal(MIN_OFFCUT_MM, 500);
  assert.equal(minOffcutMm({}), 500);
  assert.equal(minOffcutMm({ cut: {} }), 500);
});

t('الحد بيتغير من الإعدادات', () => {
  assert.equal(minOffcutMm({ cut: { minOffcutMm: 800 } }), 800);
  assert.equal(minOffcutMm({ cut: { minOffcutMm: 0 } }), 500); // صفر مش حد صالح
});

t('باقة ٥٠ سم بالظبط تتسجل', () => {
  assert.equal(keepOffcut(500, {}), true);
  assert.equal(keepOffcut(499, {}), false);
});

const groups = [
  { label: 'MAC', roleName: 'حلق', color: 'أبيض', profileSystem: 'mac', role: 'frame' },
  { label: 'MAC', roleName: 'درفة', color: '', profileSystem: 'mac', role: 'sash' }
];
const bars = [
  { index: 1, group: 'MAC · حلق · أبيض', offcutUsableMm: 1200, barLengthMm: 6000 },
  { index: 2, group: 'MAC · حلق · أبيض', offcutUsableMm: 400, barLengthMm: 6000 },
  { index: 3, group: 'MAC · درفة', offcutUsableMm: 600, barLengthMm: 6000 },
  { index: 4, group: 'حاجة تانية', offcutUsableMm: 900, barLengthMm: 6000 }
];

t('اللي أقل من الحد مايتسجلش', () => {
  const out = offcutsToRecord(bars, groups, {}, { orderId: 'o1', date: '2026-12-12' });
  assert.equal(out.length, 2);
  assert.deepEqual(out.map((o) => o.lengthMm), [1200, 600]);
});

t('الباقة بتعرف قطاعها وجزئها ولونها', () => {
  const out = offcutsToRecord(bars, groups, {}, { orderId: 'o1', date: '2026-12-12' });
  assert.equal(out[0].profileSystem, 'mac');
  assert.equal(out[0].role, 'frame');
  assert.equal(out[0].color, 'أبيض');
  assert.equal(out[0].orderId, 'o1');
  assert.equal(out[1].color, '');
});

t('حد أعلى في الإعدادات بيقلل المسجل', () => {
  const out = offcutsToRecord(bars, groups, { cut: { minOffcutMm: 1000 } }, {});
  assert.equal(out.length, 1);
});

const pool = [
  { id: 'f1', profileSystem: 'mac', role: 'frame', color: 'أبيض', lengthMm: 1200, date: '2026-12-01' },
  { id: 'f2', profileSystem: 'mac', role: 'frame', color: 'أبيض', lengthMm: 700, date: '2026-12-02' },
  { id: 'f3', profileSystem: 'mac', role: 'frame', color: 'أبيض', lengthMm: 2400, date: '2026-12-03' },
  { id: 'f4', profileSystem: 'mac', role: 'sash', color: '', lengthMm: 900, date: '2026-12-01' },
  { id: 'f5', profileSystem: 'mac', role: 'frame', color: 'أبيض', lengthMm: 1500, date: '2026-12-01', usedBy: 'o-old' }
];

t('الباقات بتتفلتر بالقطاع والجزء واللون والمستخدم', () => {
  const u = usableOffcuts(pool, { profileSystem: 'mac', role: 'frame', color: 'أبيض' });
  assert.deepEqual(u.map((o) => o.id), ['f1', 'f2', 'f3']);
});

const framePool = usableOffcuts(pool, { profileSystem: 'mac', role: 'frame', color: 'أبيض' });

t('أقصر باقة كفاية بتتعرض الأول', () => {
  assert.equal(offerOffcut(650, framePool).id, 'f2');
  assert.equal(offerOffcut(1100, framePool).id, 'f1');
  assert.equal(offerOffcut(2300, framePool).id, 'f3');
});

t('القطعة اللي أطول من كل الباقات بتروح عود جديد', () => {
  assert.equal(offerOffcut(3000, framePool), null);
});

t('حساب الشفرة بيدخل في الطلب', () => {
  assert.equal(offerOffcut(690, framePool, { kerfMm: 4 }).id, 'f2');   // 694 ≤ 700
  assert.equal(offerOffcut(697, framePool, { kerfMm: 4 }).id, 'f1');   // 701 > 700
});

t('الباقة المستخدمة ما تتعرضش', () => {
  assert.equal(offerOffcut(1400, framePool).id, 'f3');
  assert.notEqual(offerOffcut(1400, framePool).id, 'f5');
});

t('بنفس الطول الأقدم الأول', () => {
  const two = [
    { id: 'a', lengthMm: 800, date: '2026-12-05' },
    { id: 'b', lengthMm: 800, date: '2026-12-01' }
  ];
  assert.equal(offerOffcut(700, two).id, 'b');
});

t('طابور العرض: الطويل يتعرض الأول والباقة ما تتكررش', () => {
  const q = offerQueue([{ lengthMm: 600 }, { lengthMm: 1100 }, { lengthMm: 4000 }], framePool);
  assert.equal(q.picks.length, 2);
  assert.deepEqual(q.picks.map((x) => x.offcut.id), ['f1', 'f2']);
  assert.equal(q.misses.length, 1);
  assert.equal(q.misses[0].lengthMm, 4000);
});

t('تعليم الباقة كمستخدمة', () => {
  const next = markOffcutsUsed(pool, ['f1', 'f2'], 'o9', '2026-12-12');
  assert.equal(next.find((o) => o.id === 'f1').usedBy, 'o9');
  assert.equal(next.find((o) => o.id === 'f3').usedBy, undefined);
  assert.equal(usableOffcuts(next, { profileSystem: 'mac', role: 'frame', color: 'أبيض' }).map((o) => o.id).join(), 'f3');
});

t('إحصاء البواكي', () => {
  const s = offcutStats(pool, { cut: { minOffcutMm: 1000 } });
  assert.equal(s.free, 4);
  assert.equal(s.used, 1);
  assert.equal(s.totalMm, 1200 + 700 + 2400 + 900);
  assert.equal(s.belowMin, 2); // 700 و 900
});

t('مفيش بواكي = صفر', () => {
  const s = offcutStats([], {});
  assert.equal(s.free, 0);
  assert.equal(s.totalMm, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (بواقي القص)`);
