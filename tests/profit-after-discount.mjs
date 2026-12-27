// الربح المحفوظ على الأمر = الصافي بعد الخصم − التكلفة (مش البيع قبل الخصم)
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder } from '../model.js';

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
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const S = withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
S.accessories['كاوتش'].kgPerM = 0.15;
const unit = { id: 'u1', system: 'sliding', widthCm: 120, heightCm: 120, count: 1, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' };
const mk = (discountType, discountValue) => computeOrder({
  id: 'o1', material: 'aluminium', units: [unit], extras: [], pricePerM2: 1000,
  priceByType: {}, discountType, discountValue
}, S);

t('بدون خصم: الربح = الإجمالي − التكلفة', () => {
  const c = mk('amount', '');
  assert.equal(c.profit.known, true);
  assert.equal(c.profit.amount, Math.round((c.total - c.cost.total) * 100) / 100);
});

t('خصم مبلغ ٥٠٠: الربح بينزل ٥٠٠ بالظبط', () => {
  const base = mk('amount', '');
  const c = mk('amount', '500');
  assert.equal(Math.round((c.total - base.total) * 100) / 100, -500);
  assert.equal(c.profit.amount, Math.round((base.profit.amount - 500) * 100) / 100);
});

t('خصم نسبة ١٠٪: الربح = الصافي − التكلفة (مش قبل الخصم)', () => {
  const c = mk('pct', '10');
  assert.equal(c.profit.amount, Math.round((c.total - c.cost.total) * 100) / 100);
  assert.ok(c.profit.amount < mk('amount', '').profit.amount, 'الربح أقل من غير خصم');
});

t('الخصم الأكبر من الإجمالي: مفيش ربح محسوب', () => {
  const c = mk('amount', '999999');
  assert.equal(c.total, null);
});

console.log(`\n✓ ${pass} اختبار ناجح (الربح بعد الخصم)`);
