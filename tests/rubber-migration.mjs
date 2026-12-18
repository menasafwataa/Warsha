// ترحيل وزن الكاوتش: يتضاف للقديم، وما يلمسش سعر حد عدّله
import assert from 'node:assert/strict';
import { migrateRubberWeight, DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

t('إعدادات قديمة (٧٦ من غير وزن): بيتضاف الوزن', () => {
  const s = { accessories: { 'كاوتش': { name: 'كاوتش زجاج', unit: 'كجم', price: 76 } } };
  assert.equal(migrateRubberWeight(s), true);
  assert.equal(s.accessories['كاوتش'].kgPerM, 0.0833);
  assert.equal(s.accessories['كاوتش'].price, 76, 'السعر ما اتلمسش');
});

t('إعدادات بالسعر الجديد (٨٥) من غير وزن: بيتضاف', () => {
  const s = { accessories: { 'كاوتش': { name: 'كاوتش', unit: 'كجم', price: 85 } } };
  assert.equal(migrateRubberWeight(s), true);
});

t('سعر عدّله المستخدم بإيده: ما يتلمسش خالص', () => {
  const s = { accessories: { 'كاوتش': { name: 'كاوتش', unit: 'كجم', price: 92 } } };
  assert.equal(migrateRubberWeight(s), false);
  assert.equal(s.accessories['كاوتش'].kgPerM, undefined);
});

t('عنده وزن مسجل: ما يتغيّرش', () => {
  const s = { accessories: { 'كاوتش': { price: 85, kgPerM: 0.11 } } };
  assert.equal(migrateRubberWeight(s), false);
  assert.equal(s.accessories['كاوتش'].kgPerM, 0.11);
});

t('مفيش كاوتش: مفيش ترحيل', () => {
  assert.equal(migrateRubberWeight({ accessories: {} }), false);
  assert.equal(migrateRubberWeight(null), false);
});

t('الافتراضي الجديد فيه الوزن أصلًا', () => {
  assert.equal(DEFAULT_SETTINGS.accessories['كاوتش'].kgPerM, 0.0833);
});

console.log(`\n✓ ${pass} اختبار ناجح (ترحيل وزن الكاوتش)`);
