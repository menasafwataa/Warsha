// التكلفة على الأمر = الأمتار المستهلكة + الهالك اللي مش هينفع.
// الأعواد الكاملة بتدخل المخزون كأصل، والبواقي الصالحة بترجع مخزون — مش مصروف على الأمر.
import assert from 'node:assert/strict';
import { consumedMm } from '../nesting.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { quote } from '../cost.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

ok('المشتري − البواقي الصالحة = اللي بيتحمّل', () => {
  const cm = consumedMm({ usedMm: 12000, cutMm: 6800, reusableMm: 4600, wasteMm: 5200 });
  assert.equal(cm.chargeMm, 7400, 'اللي بيتحمّل = ١٢٠٠٠ − ٤٦٠٠');
  assert.equal(cm.scrapMm, 600, 'الهالك = اللي اتحمّل − القطع');
});

ok('بواقي مش صالحة = تتحمّل كلها', () => {
  const cm = consumedMm({ usedMm: 6000, cutMm: 2500, reusableMm: 0 });
  assert.equal(cm.chargeMm, 6000);
  assert.equal(cm.scrapMm, 3500);
});

ok('شباك ٩٠×٨٥: التكلفة على المستهلك مش على الأعواد الكاملة', () => {
  const s = S();
  s.pricing.salePerM2 = 3000;
  s.pricing.wastePct = 0;
  const q = quote([{ system: 'sliding', widthCm: 90, heightCm: 85, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }], s);
  const profiles = (q.detail && q.detail.profiles) || [];
  assert.ok(profiles.length > 0, 'مفيش قطاعات');
  const purchased = profiles.reduce((a, p) => a + p.meters, 0);
  const charged = profiles.reduce((a, p) => a + p.chargeMeters, 0);
  assert.ok(charged < purchased, `اللي اتحمّل ${charged} لازم يبقى أقل من المشترى ${purchased}`);
  for (const p of profiles) {
    assert.ok(p.chargeMeters <= p.meters + 0.001, `${p.role}: اتحمّل أكتر من المشترى`);
    assert.ok(p.chargeMeters >= p.usedMeters - 0.001, `${p.role}: اتحمّل أقل من القطع`);
  }
  // والتكلفة مبنية على الأمتار المحمّلة، مش على المشتراة
  const perM = Number((s.profileSystems.mac_jumbo100 || {}).pricePerM);
  if (perM > 0) {
    const expected = charged * perM;
    assert.ok(Math.abs(q.cost.aluminium - expected) <= Math.max(2, expected * 0.02), `التكلفة ${q.cost.aluminium} مش على الأمتار المحمّلة ${expected}`);
  }
});

ok('الهالك مش مضاف مرتين', () => {
  const s = S();
  s.pricing.wastePct = 0;
  const q = quote([{ system: 'sliding', widthCm: 200, heightCm: 120, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }], s);
  assert.equal(q.cost.waste.amount, 0, 'الهالك اتضاف على التكلفة تاني');
  assert.ok(q.cost.waste.nestPct > 0, 'الهالك الحقيقي مش معروف');
});

console.log(`\n✓ ${pass} اختبار ناجح (التكلفة بالمتر المستهلك)`);
