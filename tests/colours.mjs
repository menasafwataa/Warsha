// اختبارات الألوان: سعر ومخزون لكل لون
import assert from 'node:assert/strict';
import { colourKey, colourTable, colourExtra, colourPrice, applyColourPrices, stockByColour, colourMatrix, setColourExtra } from '../colours.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = {
  profileSystems: {
    mac: { name: 'MAC', pricePerM2: 1200 },
    sono: { name: 'سوناتا', pricePerM2: 0 }
  },
  colors: [
    { key: 'أبيض', name: 'أبيض', extraPerM2: 0 },
    { key: 'خشبي', name: 'خشبي', extraPerM2: 150 }
  ],
  colorPrices: { 'mac|خشبي': 200 }
};

t('تنضيف اسم اللون', () => {
  assert.equal(colourKey('  أبيض   سادة '), 'أبيض سادة');
  assert.equal(colourKey(null), '');
});

t('جدول الألوان من الإعدادات', () => {
  const tbl = colourTable(settings);
  assert.equal(tbl.length, 2);
  assert.equal(tbl.find((c) => c.key === 'خشبي').extraPerM2, 150);
});

t('جدول فاضي = أبيض بزيادة صفر', () => {
  const tbl = colourTable({});
  assert.deepEqual(tbl.map((c) => c.key), ['أبيض']);
  assert.equal(tbl[0].extraPerM2, 0);
});

t('زيادة القطاع بتغلب العامة', () => {
  assert.equal(colourExtra(settings, 'mac', 'خشبي').extraPerM2, 200);
  assert.equal(colourExtra(settings, 'sono', 'خشبي').extraPerM2, 150);
});

t('لون مش متسجل = زيادة صفر ومصدره معروف', () => {
  const ex = colourExtra(settings, 'mac', 'أحمر');
  assert.equal(ex.extraPerM2, 0);
  assert.equal(ex.source, 'اللون مش متسجل');
});

t('سعر المتر للون = سعر القطاع + الزيادة', () => {
  assert.equal(colourPrice(settings, 'mac', 'أبيض').pricePerM2, 1200);
  assert.equal(colourPrice(settings, 'mac', 'خشبي').pricePerM2, 1400);
  assert.equal(colourPrice(settings, 'sono', 'خشبي').pricePerM2, null);
});

t('سعر القطاع بيتقرا من pricePerM (مكانه الحقيقي)', () => {
  const s2 = { ...settings, profileSystems: { mac: { name: 'MAC', pricePerM: 900 } } };
  assert.equal(colourPrice(s2, 'mac', 'أبيض').pricePerM2, 900);
  assert.equal(colourPrice(s2, 'mac', 'خشبي').pricePerM2, 1100);
  const d = applyColourPrices({ units: [{ color: 'خشبي', profileSystem: 'mac' }] }, s2);
  assert.equal(d.units[0].finishPricePerM2, 1100);
});

t('قطاع من غير سعر: السعر مش متسجل', () => {
  const p = colourPrice(settings, 'sono', 'أبيض');
  assert.equal(p.pricePerM2, null);
  assert.equal(p.missing, true);
});

t('زيادة سالبة بتنقص السعر', () => {
  const s2 = setColourExtra(settings, 'أبيض', -100);
  assert.equal(colourPrice(s2, 'mac', 'أبيض').pricePerM2, 1100);
});

t('تحديث زيادة لون لقطاع معيّن', () => {
  const s2 = setColourExtra(settings, 'خشبي', 300, 'sono');
  assert.equal(colourExtra(s2, 'sono', 'خشبي').extraPerM2, 300);
  assert.equal(colourExtra(settings, 'sono', 'خشبي').extraPerM2, 150); // الأصل ما اتغيرش
});

t('تعبئة سعر اللون على بنود العرض', () => {
  const draft = { items: [{ color: 'خشبي', profileSystem: 'mac' }, { color: 'أبيض', profileSystem: 'mac', finishPricePerM2: 999 }] };
  const out = applyColourPrices(draft, settings);
  assert.equal(out.items[0].finishPricePerM2, 1400);
  assert.equal(out.items[1].finishPricePerM2, 999); // سعر الورشة ما اتلمسش
});

t('بند من غير لون مايتلمسش', () => {
  const draft = { items: [{ profileSystem: 'mac' }] };
  const out = applyColourPrices(draft, settings);
  assert.equal(out.items[0].finishPricePerM2, undefined);
});

const balances = [
  { profileSystem: 'mac', role: 'frame', color: 'أبيض', barsLeft: 5, barsIn: 10, barsOut: 5, offcutMmLeft: 0 },
  { profileSystem: 'mac', role: 'sash', color: 'أبيض', barsLeft: 2, barsIn: 4, barsOut: 2, offcutMmLeft: 0 },
  { profileSystem: 'mac', role: 'frame', color: 'خشبي', barsLeft: 3, barsIn: 3, barsOut: 0, offcutMmLeft: 0 }
];

t('المخزون بيتفصل باللون', () => {
  const s = stockByColour(balances);
  assert.deepEqual(s.colours.sort(), ['أبيض', 'خشبي']);
  const white = s.byColour.find((c) => c.colour === 'أبيض');
  assert.equal(white.barsLeft, 7); // 5 + 2
  assert.deepEqual(white.roles.sort(), ['frame', 'sash']);
});

t('المصفوفة: صف لكل قطاع × لون بالسعر والرصيد', () => {
  const m = colourMatrix(settings, balances);
  assert.ok(m.rows.length >= 4);
  const macWood = m.rows.find((r) => r.profileSystem === 'mac' && r.colour === 'خشبي');
  assert.equal(macWood.pricePerM2, 1400);
  assert.equal(macWood.barsLeft, 3);
  assert.equal(macWood.hasStock, true);
  const sono = m.rows.find((r) => r.profileSystem === 'sono' && r.colour === 'أبيض');
  assert.equal(sono.missing, true);
});

t('لون مستخدم في المخزون بيظهر حتى لو مش في الجدول', () => {
  const m = colourMatrix(settings, [...balances, { profileSystem: 'mac', role: 'frame', color: 'رمادي', barsLeft: 1 }]);
  assert.ok(m.colours.includes('رمادي'));
  const row = m.rows.find((r) => r.colour === 'رمادي' && r.profileSystem === 'mac');
  assert.equal(row.extraPerM2, 0);
  assert.equal(row.barsLeft, 1);
});

console.log(`\n✓ ${pass} اختبار ناجح (ألوان)`);
