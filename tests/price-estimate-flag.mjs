// قرار مينا (٢٧ ديسمبر): سعر الكيلو الافتراضي يفضل، بس يبان تقديري لحد ما الورشة تكتب سعرها.
// (١) جنب السعر نص صريح «سعر تقديري — عدّله لسعر شرائك» (٢) تكلفة الشغل عليها شارة تقديري
// (٣) أول ما الورشة تكتب سعرها الشارة تتشال (٤) سعر الكيلو في كارت «جهّز ورشتك».
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { DEFAULT_SETTINGS, estimateInputs } from '../settings.js';

// التست بيحدد سعر الكيلو بنفسه: البرنامج بقى ما بيحطش سعر افتراضي للقطاع (قرار ٢٨ ديسمبر)،
// فأي تست محتاج تكلفة معروفة لازم يقول سعره — مش يعتمد على رقم مخفي في الإعدادات.
const withKgPrice = (S, price = 250, glassPrice = 400) => {
  for (const p of Object.values((S && S.profileSystems) || {})) {
    if (p && !(Number(p.pricePerKg) > 0) && !(Number(p.pricePerM) > 0)) p.pricePerKg = price;
  }
  // وسعر الزجاج كمان: البرنامج بقى ما بيحطش سعر زجاج افتراضي (قرار ٢٨ ديسمبر).
  for (const g of Object.values((S && S.glass) || {})) {
    if (g && !(Number(g.pricePerM2) > 0)) g.pricePerM2 = glassPrice;
  }
  return S;
};


const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const settingsJs = readFileSync(new URL('../settings.js', import.meta.url), 'utf8');

// قرار ٢٨ ديسمبر: الإعدادات الافتراضية مالهاش سعر كيلو خالص (مفيش رقم مخترع)،
// فلما الورشة تكتب سعرها بنفسها مايبقاش فيه أي تقدير.
assert.equal(estimateInputs(JSON.parse(JSON.stringify(DEFAULT_SETTINGS))).prices.length, 0, 'لسه فيه سعر قطاع افتراضي');

const S = withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
for (const b of [S.systems || {}, S.profileSystems || {}]) for (const k of Object.keys(b)) {
  const p = b[k]; if (p && typeof p === 'object') { p.source = 'workshop'; p.verified = true; }
}
assert.equal(estimateInputs(S).prices.length, 0, 'لسه بيقول تقديري بعد ما الورشة كتبت أسعارها');

assert.ok(/'est\.priceHint': 'سعر تقديري — عدّله لسعر شرائك\.'/.test(i18n), 'مفيش نص «سعر تقديري — عدّله لسعر شرائك»');
assert.ok(/t\('est\.priceHint'\)/.test(app), 'النص مش معروض جنب السعر');
assert.ok(/estimateBadge\(priceIsEstimate\)/.test(app), 'تكلفة الشغل مش عليها شارة تقديري');
assert.ok(/gap\.kgEstimate/.test(app), 'سعر الكيلو مش في كارت التجهيز');
// القايمة وشاشة تعديل القطاع لازم يقولوا تقديري كمان
assert.ok(/ps\.source !== 'workshop' \? ' · <b style="color:#b45309">' \+ t\('est\.tag2'\)/.test(app), 'القايمة مش بتقول تقديري');
assert.ok(/<label>سعر الكيلو \$\{estimateBadge\(ps\.source !== 'workshop'/.test(app), 'شاشة تعديل القطاع مش عليها شارة');
// شاشتين لتعديل السعر: تعديل القطاع بتكتب source/verified/priceSource، والإعدادات source/verified
assert.ok(/ps\.source = 'workshop';\s*\n\s*ps\.verified = true;/.test(app), 'تعديل القطاع مش بيسجّل إن السعر بقى من الورشة');
assert.ok(/sys\.source \|\| sys\.priceSource/.test(i18nSrc(settingsJs)), 'الحقل priceSource مش محسوب');
function i18nSrc(x) { return x; }
console.log('✓ 8 اختبار ناجح (السعر التقديري معلَّم)');
