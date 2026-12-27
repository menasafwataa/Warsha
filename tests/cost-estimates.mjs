// الربح السالب: التقرير بيحسب صح، بس لازم يقول إن التكلفة مبنية على تقديرات.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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


let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('الإعدادات الافتراضية مالهاش سعر كيلو — مفيش رقم مخترع', () => {
  // قرار مينا ٢٨ ديسمبر: أي رقم مالوش مصدر بتاريخه ما يبقاش موجود.
  // فورشة جديدة مالهاش سعر قطاع، والبرنامج بيقول «سعر الكيلو مش متسجل» بدل رقم.
  const est = estimateInputs(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  assert.equal(est.prices.length, 0, 'لسه فيه سعر قطاع افتراضي');
  for (const [k, ps] of Object.entries(DEFAULT_SETTINGS.profileSystems || {})) {
    if (!ps || ps.material === 'acryl' || ps.material === 'sheet') continue;
    assert.ok(!(Number(ps.pricePerKg) > 0), `القطاع ${k} لسه بسعر افتراضي`);
  }
  // واللى بيفضل تقديري فعلًا (أوزان/مصنعية/إكسسوار) لسه معروف كتقدير
  assert.equal(est.weights, true, 'أوزان القطاعات التقديرية مش متعرف عليها');
});

ok('لما الورشة تحط أسعارها هي، التقدير يختفي', () => {
  const S = withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  for (const bucket of [S.systems || {}, S.profileSystems || {}]) {
    for (const k of Object.keys(bucket)) {
      const sys = bucket[k];
      if (!sys || typeof sys !== 'object') continue;
      if (sys.pricePerKg) { sys.source = 'workshop'; sys.verified = true; }
      if (sys.price && typeof sys.price === 'object') { sys.price.source = 'workshop'; sys.price.verified = true; }
      sys.weightsSource = 'workshop';
    }
  }
  S.labourSource = 'workshop';
  const est = estimateInputs(S);
  assert.equal(est.any, false, 'لسه بيقول تقديري وهو مش تقديري');
});

ok('اللافتة فوق كارت الربح مش تحته', () => {
  const i = app.indexOf('${estimateBannerHtml(state.settings)}');
  const j = app.indexOf('ربح ${esc(monthLabel(month))}');
  assert.ok(i > 0 && j > i, 'اللافتة مش قبل الكارت');
});

ok('اللافتة بتسمّي الأرقام مش كلام عام', () => {
  assert.ok(/estb\.price/.test(app) && /estb\.labour/.test(app), 'اللافتة مش بتسمّي المدخلات');
});

console.log(`\n✓ ${pass} اختبار ناجح (تقديرات التكلفة)`);
