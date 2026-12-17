// اختبارات توزيع وحدات المطبخ على الطول
import assert from 'node:assert/strict';
import { fillRun, layoutKitchen, addUnit, removeUnitAt, LADDER, DEFAULTS } from '../kitchenlayout.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('٣٠٠ سم = ٩٠×٣ + ٣٠ ومفيش فراغ', () => {
  const r = fillRun(300);
  assert.deepEqual(r.widths, [90, 90, 90, 30]);
  assert.equal(r.remainderCm, 0);
  assert.equal(r.widths.reduce((a, b) => a + b, 0), 300);
});

t('٣٢٠ سم = ٣١٥ + فراغ ٥ (الفراغ بيتسجل، مش وحدة مخترعة)', () => {
  const r = fillRun(320);
  assert.deepEqual(r.widths, [90, 90, 90, 45]);
  assert.equal(r.widths.reduce((a, b) => a + b, 0), 315);
  assert.equal(r.remainderCm, 5);
});

t('٢٥٠ سم = ٩٠+٩٠+٦٠ وفراغ ١٠', () => {
  const r = fillRun(250);
  assert.deepEqual(r.widths, [90, 90, 60]);
  assert.equal(r.remainderCm, 10);
});

t('٤٠٠ سم = ٣٩٠ + فراغ ١٠', () => {
  const r = fillRun(400);
  assert.deepEqual(r.widths, [90, 90, 90, 90, 30]);
  assert.equal(r.remainderCm, 10);
});

t('خط واحد: وحدات سفلية وعلوية بنفس العرض', () => {
  const k = layoutKitchen({ shape: 'line', lengthCm: 300 });
  assert.equal(k.runs.length, 1);
  assert.equal(k.totals.baseUnits, 4);
  assert.equal(k.totals.wallUnits, 4);
  assert.equal(k.totals.unitsLengthCm, 300);
  const base = k.units.filter((u) => u.tier === 'base');
  assert.deepEqual(base.map((u) => u.widthCm), [90, 90, 90, 30]);
  assert.equal(base[0].xCm, 0);
  assert.equal(base[3].xCm, 270);
  assert.equal(base[0].heightCm, DEFAULTS.baseHCm);
  const wall = k.units.filter((u) => u.tier === 'wall');
  assert.equal(wall[0].yCm, DEFAULTS.baseHCm + DEFAULTS.marbleHCm);
  assert.equal(wall[0].heightCm, DEFAULTS.wallHCm);
});

t('ركنة L: حيطتين وكل واحدة بتتوزّع لوحدها', () => {
  const k = layoutKitchen({ shape: 'l', lengthCm: 300, secondCm: 200 });
  assert.equal(k.runs.length, 2);
  assert.deepEqual(k.runs[1].widths, [90, 90]);
  assert.equal(k.totals.baseUnits, 4 + 2);
});

t('U: تلات حيطان', () => {
  const k = layoutKitchen({ shape: 'u', lengthCm: 300, secondCm: 200, thirdCm: 150 });
  assert.equal(k.runs.length, 3);
  assert.equal(k.totals.baseUnits, 4 + 2 + 2);
});

t('ارتفاعات قابلة للتغيير', () => {
  const k = layoutKitchen({ shape: 'line', lengthCm: 300, baseHCm: 80, wallHCm: 65, marbleHCm: 3 });
  assert.equal(k.units[0].heightCm, 80);
  assert.equal(k.units.find((u) => u.tier === 'wall').heightCm, 65);
  assert.equal(k.units.find((u) => u.tier === 'wall').yCm, 83);
});

t('من غير وحدات علوية', () => {
  const k = layoutKitchen({ shape: 'line', lengthCm: 300, withWallUnits: false });
  assert.equal(k.totals.wallUnits, 0);
});

t('تزويد وشيل وحدة', () => {
  const run = { lengthCm: 300, widths: [90, 90, 90, 30], remainderCm: 0 };
  const added = addUnit(run, 60);
  assert.deepEqual(added.run.widths, [90, 90, 90, 30, 60]);
  assert.equal(added.run.remainderCm, 0);
  const removed = removeUnitAt(added.run, 0);
  assert.deepEqual(removed.widths, [90, 90, 30, 60]);
  assert.equal(removed.remainderCm, 30);
});

t('سلّم المقاسات', () => {
  assert.deepEqual(LADDER, [90, 80, 60, 45, 30]);
});

console.log(`\n${pass} اختبار ناجح (توزيع المطابخ)`);
