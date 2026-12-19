// قايمة القص: رقم عود متسلسل على الأمر كله + الزاوية الحقيقية
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../settings.js';
import { materialsReport } from '../matreport.js';
import { cutMap } from '../stock.js';
import { numberedCutList, barcodeSvg } from '../labels.js';
import { workOrderRows } from '../branding.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
const u = (id, ps, w = 150, h = 120, leaves = 2) => ({
  id, system: 'sliding', widthCm: w, heightCm: h, count: 1, leaves,
  profileSystem: ps, glass: 'سنجل 6', color: 'أبيض', cutAngle: 45
});

ok('رقم العود متسلسل على الأمر كله، مش بيبدأ من ١ لكل قطاع', () => {
  const rep = materialsReport({ units: [u('a', 'mac_jumbo100'), u('b', 'aluminco_sl200', 120, 100)] }, S());
  const cm = cutMap(rep);
  assert.ok(cm.bars.length >= 2, 'فيه أعواد من أكتر من قطاع');
  const nos = cm.bars.map((b) => b.barNo);
  assert.deepEqual(nos, nos.slice().sort((x, y) => x - y), 'متسلسلة');
  assert.equal(new Set(nos).size, nos.length, 'مفيش رقم متكرر');
  assert.equal(nos[0], 1);
  assert.equal(nos[nos.length - 1], cm.bars.length);
});

ok('قايمة القص بتطبع رقم العود المتسلسل ومجموعة القطاع', () => {
  const rep = materialsReport({ units: [u('a', 'mac_jumbo100'), u('b', 'aluminco_sl200', 120, 100)] }, S());
  const cm = cutMap(rep);
  const list = numberedCutList(cm.bars, { trimMm: 0 });
  const barsInList = [...new Set(list.rows.map((r) => r.bar))];
  assert.equal(barsInList.length, cm.bars.length, 'كل عود ظهر برقمه');
  assert.ok(list.rows.every((r) => r.barGroup), 'كل قطعة معاها اسمها/مجموعتها');
});

ok('الزاوية الحقيقية ٤٥ مش ٩٠', () => {
  const rep = materialsReport({ units: [u('a', 'mac_jumbo100')] }, S());
  const cm = cutMap(rep);
  assert.ok(cm.bars.some((b) => (b.angles || []).some((a) => a === 45)), 'الزاوية اتحفظت على العود');
  const list = numberedCutList(cm.bars, { trimMm: 0 });
  assert.ok(list.rows.some((r) => r.angle === 45), 'القايمة فيها ٤٥');
});

ok('الطبع بيطبع الزاوية الحقيقية، ومن غيرها «—» مش ٩٠', () => {
  const rows = workOrderRows([{ seq: 1, bar: 1, barGroup: 'جامبو', lengthCm: 100, cutCm: 101, angle: 45 }]);
  assert.equal(rows[0].cells[5], '45°');
  const noAngle = workOrderRows([{ seq: 2, bar: 2, barGroup: 'جامبو', lengthCm: 100, cutCm: 101, angle: null }]);
  assert.equal(noAngle[0].cells[5], '—');
});

// الملصق: الباركود بيملأ الكارت بدل ما يطلع بره، واللي تحت الباركود كود قصير
ok('الباركود مرن العرض والملصق بيطبع كود قصير', () => {
  const bc = barcodeSvg('A1B2C3D4-03', { label: '#c3d4-03' });
  assert.match(bc.svg, /max-width:100%/, 'العرض بيقل مع الكارت');
  assert.match(bc.svg, /preserveAspectRatio="xMidYMid meet"/, 'بيتحافظ على النسبة');
  assert.ok(bc.svg.includes('>#c3d4-03<'), 'الكود القصير هو اللي مطبوع تحت الباركود');
  assert.ok(!bc.svg.includes('>A1B2C3D4-03<'), 'الكود الطويل مش مطبوع تحت الباركود');
});

console.log(`\n✓ ${pass} اختبار ناجح (ترقيم أعواد القص)`);
