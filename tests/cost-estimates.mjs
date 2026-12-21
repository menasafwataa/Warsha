// الربح السالب: التقرير بيحسب صح، بس لازم يقول إن التكلفة مبنية على تقديرات.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_SETTINGS, estimateInputs } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('الإعدادات الافتراضية فيها تقديرات — والبرنامج بيشوفها', () => {
  const est = estimateInputs(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  assert.equal(est.any, true, 'مفيش تقديرات متعرف عليها');
  assert.ok(est.prices.length > 0, 'أسعار القطاعات التقديرية مش متعرف عليها');
  assert.equal(est.weights, true, 'أوزان القطاعات التقديرية مش متعرف عليها');
  assert.ok(est.labour > 0, 'المصنعية مش متعرف عليها كتقدير');
});

ok('لما الورشة تحط أسعارها هي، التقدير يختفي', () => {
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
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
