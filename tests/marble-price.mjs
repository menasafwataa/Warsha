// سعر الرخامة: أمتار × سعر متر مسجّل. من غير سعر = «مش متسجل»، ومش صفر.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { marbleMetres, marblePrice, setMarblePrice, addMarble } from '../marble.js';
import { materialsReport } from '../matreport.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) الأمتار: وحدات المطبخ الأرضية بس
const units = [
  { system: 'kitchen', tier: 'base', widthCm: 60, count: 2, heightCm: 85 },
  { system: 'kitchen', tier: 'wall_low', widthCm: 60, count: 1, heightCm: 70 },
  { system: 'sliding', tier: 'base', widthCm: 200, count: 1, heightCm: 120 }
];
assert.equal(marbleMetres(units, {}), 1.2);
ok('الأمتار = عرض الوحدات الأرضية × العدد (1.2 م)');

// ٢) السعر: مسجّل / مش مسجّل
const s1 = { marble: { g: { name: 'جرانيت', pricePerM: 450 }, r: { name: 'رخام' } } };
assert.equal(marblePrice(s1, 'g'), 450);
assert.equal(marblePrice(s1, 'r'), null, 'السعر مش متسجل لازم يبقى null');
assert.equal(marblePrice(s1, 'نوع-مش-موجود'), null);
ok('السعر المش متسجل بيرجع null مش صفر');

// ٣) تسجيل سعر ومسحه
const s2 = setMarblePrice(s1, 'r', '300');
assert.equal(marblePrice(s2, 'r'), 300);
assert.equal(marblePrice(setMarblePrice(s2, 'r', ''), 'r'), null);
ok('تسجيل السعر ومسحه');

// ٤) التقرير: الرخامة بند بتكلفة وداخلة في تكلفة المواد
const settings = { marble: { g: { name: 'جرانيت', pricePerM: 450 } }, systems: { kitchen: {} }, profileSystems: {}, pricing: {}, extras: [] };
const draft = { units: [units[0]], design: { room: { finish: { marble: 'جرانيت' } } } };
const rep = materialsReport(draft, settings);
assert.equal(rep.totals.marbleMetres, 1.2);
assert.equal(rep.totals.marbleCost, 540);
assert.equal(rep.marble[0].name, 'جرانيت');
ok('التقرير: 1.2 م × 450 = 540 ج');

// ٥) من غير نوع أو من غير سعر: التكلفة مش معروفة + سبب مكتوب
const noType = materialsReport({ ...draft, design: { room: { finish: {} } } }, settings);
assert.equal(noType.totals.marbleCost, null);
assert.ok(noType.missing.some((m) => m.includes('نوع الرخامة')));
const noPrice = materialsReport(draft, { ...settings, marble: { g: { name: 'جرانيت' } } });
assert.equal(noPrice.totals.marbleCost, null);
assert.ok(noPrice.missing.some((m) => m.includes('سعر متر الرخامة مش متسجل')));
assert.equal(noPrice.totals.materialsCost, null, 'تكلفة المواد لازم تبقى مش معروفة');
ok('نوع/سعر ناقص: التكلفة مش معروفة والسبب مكتوب');

// ٦) إضافة نوع رخام بسعر
const added = addMarble({}, { name: 'كوارتز', pricePerM: 800 });
assert.equal(added.ok, true);
assert.equal(marblePrice(added.settings, added.key), 800);
ok('إضافة نوع رخام بسعر');

console.log(`\n${n} اختبار ناجح (سعر الرخامة)`);

// ٧) شرح شاشة الرخام ما يقولش «مفيش سعر هنا» وهو فيه خانة سعر
{
  const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
  assert.ok(!/مفيش سعر هنا/.test(i18n), 'شرح شاشة الرخام لسه بيقول مفيش سعر');
  assert.ok(/سعر المتر/.test(i18n), 'الشرح مش بيقول إن سعر المتر بيتسجل هنا');
  console.log('✓ شرح شاشة الرخام بيوصف خانة سعر المتر');
}
