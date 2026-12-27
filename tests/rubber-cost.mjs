// الكاوتش: من غير وزن المتر التكلفة ناقصة (مش صفر ومش «معروفة»)
import assert from 'node:assert/strict';
import { quote } from '../cost.js';
import { DEFAULT_SETTINGS } from '../settings.js';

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
const t = (name, fn) => { try { fn(); pass++; console.log('  ✓', name); } catch (e) { console.log('  ✗', name, e.message); throw e; } };

// أمر بسيط: شباك سحّاب ١٢٠×١٢٠ بإعدادات الورشة الافتراضية
const base = () => withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
const item = { system: 'sliding', widthCm: 120, heightCm: 120, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' };

const run = (kgPerM) => {
  const S = base();
  S.accessories['كاوتش'] = { name: 'كاوتش زجاج', unit: 'كجم', price: 76 };
  if (kgPerM != null) S.accessories['كاوتش'].kgPerM = kgPerM;
  const r = quote([item], S);
  const rubber = (r.detail.accessories || []).find((a) => a.key === 'كاوتش') || {};
  return { r, rubber };
};

t('من غير وزن المتر: التكلفة مش معروفة (مش صفر مؤكد)', () => {
  const { r, rubber } = run(null);
  assert.ok(rubber.qty > 0, 'فيه أمتار كاوتش');
  assert.equal(rubber.cost, 0);
  assert.equal(r.cost.known, false, 'التكلفة لازم تكون ناقصة');
  assert.ok(r.cost.missing.some((m) => m.includes('كاوتش')), 'سبب النقص مكتوب: ' + r.cost.missing.join(' · '));
  assert.equal(r.profit.known, false, 'الربح مش معروف');
  assert.equal(r.profit.amount, null);
});

t('بوزن المتر: الكاوتش بيتحسب فعلًا', () => {
  const { r, rubber } = run(0.15);
  assert.ok(rubber.cost > 0, 'الكاوتش ليه تكلفة');
  const expected = Math.round(rubber.qty * 0.15 * 76 * 100) / 100;
  assert.equal(rubber.cost, expected);
  assert.ok(!r.cost.missing.some((m) => m.includes('كاوتش')), 'مفيش نقص كاوتش');
});

t('لو الوحدة بالمتر: السعر × الأمتار زي الأول', () => {
  const S = base();
  S.accessories['كاوتش'] = { name: 'كاوتش زجاج', unit: 'متر', price: 20 };
  const r = quote([item], S);
  const rubber = (r.detail.accessories || []).find((a) => a.key === 'كاوتش') || {};
  assert.ok(rubber.cost > 0);
  assert.equal(rubber.cost, Math.round(rubber.qty * 20 * 100) / 100);
});

t('السعر نفسه مش متسجل: نقص تكلفة برضه', () => {
  const S = base();
  S.accessories['كاوتش'] = { name: 'كاوتش زجاج', unit: 'كجم', price: null, kgPerM: 0.15 };
  const r = quote([item], S);
  assert.equal(r.cost.known, false);
});

t('الافتراضي: ٨٥ ج/كجم × ٠٫٠٨٣٣ = ≈ ٧٫٠٨ ج للمتر', () => {
  const S = withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  const r = quote([item], S);
  const rubber = (r.detail.accessories || []).find((a) => a.key === 'كاوتش') || {};
  const perM = Math.round((rubber.cost / rubber.qty) * 1000) / 1000;
  assert.ok(Math.abs(perM - 7.08) < 0.02, `سعر المتر ${perM}`);
  assert.equal(r.cost.known, true, 'التكلفة معروفة بالإعدادات الافتراضية');
  assert.ok(!r.cost.missing.some((m) => m.includes('كاوتش')), 'مفيش نقص كاوتش');
});

console.log(`\n✓ ${pass} اختبار ناجح (تكلفة الكاوتش)`);
