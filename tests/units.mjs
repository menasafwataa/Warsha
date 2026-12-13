// اختبارات الوحدات والتحذيرات
import assert from 'node:assert/strict';
import { UNITS, unitOf, fromMm, toMm, formatMm, checkUnit, checkOrderUnits } from '../units.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('ثلاث وحدات', () => {
  assert.deepEqual(UNITS.map((u) => u.key), ['cm', 'mm', 'inch']);
  assert.equal(unitOf({}).key, 'cm');
  assert.equal(unitOf({ units: { display: 'inch' } }).key, 'inch');
});

t('مم ← سم', () => {
  assert.equal(fromMm(1200, {}), 120);
  assert.equal(formatMm(1200, {}), '120 سم');
});

t('مم ← بوصة', () => {
  assert.equal(fromMm(254, { units: { display: 'inch' } }), 10);
});

t('سم ← مم', () => {
  assert.equal(toMm(120, {}), 1200);
  assert.equal(toMm(10, { units: { display: 'inch' } }), 254);
});

t('تنسيق بالمليمتر من غير كسور', () => {
  assert.equal(formatMm(1205, { units: { display: 'mm' } }), '1205 مم');
});

t('من غير حدود = مش معروف', () => {
  const r = checkUnit({ sashWMm: 700, sashHMm: 1200 }, {});
  assert.equal(r.ok, null);
  assert.equal(r.unknown, true);
  assert.match(r.reason, /مش متسجلة/);
});

const settings = { limits: { minSashWidthMm: 400, maxSashWidthMm: 900, minSashHeightMm: 300, maxSashHeightMm: 2200, maxLeaves: 4, minFrameMm: 40 } };

t('وحدة جوه الحدود', () => {
  const r = checkUnit({ sashWMm: 700, sashHMm: 1200, leaves: 2, frameMm: 45 }, settings);
  assert.equal(r.ok, true);
  assert.equal(r.failures.length, 0);
});

t('ضلفة عريضة أوي', () => {
  const r = checkUnit({ sashWMm: 1200, sashHMm: 1200 }, settings);
  assert.equal(r.ok, false);
  assert.equal(r.failures[0].rule, 'sashW');
  assert.match(r.failures[0].label, /أكبر من الحد/);
});

t('ضلفة قصيرة أوي', () => {
  const r = checkUnit({ sashHMm: 200 }, settings);
  assert.equal(r.ok, false);
  assert.equal(r.failures[0].rule, 'sashH');
});

t('عدد ضلف أكبر من الحد', () => {
  const r = checkUnit({ sashWMm: 500, leaves: 6 }, settings);
  assert.equal(r.ok, false);
  assert.ok(r.failures.some((f) => f.rule === 'leaves'));
});

t('حلق رفيع أوي', () => {
  const r = checkUnit({ frameMm: 30 }, settings);
  assert.equal(r.ok, false);
});

t('فحص كل وحدات أمر', () => {
  const res = checkOrderUnits([{ name: 'شباك', sashWMm: 700, sashHMm: 1200 }, { name: 'باب', sashWMm: 2000, sashHMm: 1200 }], settings);
  assert.equal(res.total, 2);
  assert.equal(res.failed.length, 1);
  assert.equal(res.failed[0].name, 'باب');
  assert.equal(res.ok, false);
});

t('أمر من غير وحدات', () => {
  const res = checkOrderUnits([], settings);
  assert.equal(res.total, 0);
  assert.equal(res.ok, true);
});

console.log(`\n✓ ${pass} اختبار ناجح (وحدات وتحذيرات)`);
