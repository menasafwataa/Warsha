// كتالوج الرخام + الخامات الجديدة: التسجيل بالاسم واللون، والخامات من غير سعر.
import assert from 'node:assert/strict';
import { marbleList, addMarble, removeMarble, marbleKeyOf, marbleKnown } from '../marble.js';
import { DEFAULT_SETTINGS, cloneSettings } from '../settings.js';
import { materialList } from '../materials.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };

t('ميلامين وخشب أبيض موجودين كخامات من غير سعر', () => {
  const mats = materialList(DEFAULT_SETTINGS);
  const keys = mats.map((m) => m.key);
  assert.ok(keys.includes('melamine'), keys.join(','));
  assert.ok(keys.includes('whitewood'), keys.join(','));
  const mel = mats.find((m) => m.key === 'melamine');
  const wood = mats.find((m) => m.key === 'whitewood');
  assert.equal(mel.pricePerKg, null);
  assert.equal(wood.pricePerKg, null);
  assert.equal(mel.salePerM2, 0);
  assert.equal(mel.name, 'ميلامين');
  assert.equal(wood.name, 'خشب أبيض');
  // الألوميتال كمان بلا سعر كيلو افتراضي (قرار ٢٨ ديسمبر: مفيش رقم بلا مصدر)
  const alu = mats.find((m) => m.key === 'aluminium');
  assert.equal(alu.pricePerKg, null);
});

t('الكتالوج الافتراضي فيه كتالوج رخام فاضي (مش مخترع)', () => {
  assert.deepEqual(DEFAULT_SETTINGS.marble, {});
  assert.deepEqual(marbleList(DEFAULT_SETTINGS), []);
});

t('تسجيل رخامة بالاسم واللون', () => {
  const res = addMarble({}, { name: 'رخام أسود', hex: '#1d1e20' });
  assert.equal(res.ok, true);
  const list = marbleList(res.settings);
  assert.equal(list.length, 1);
  assert.equal(list[0].name, 'رخام أسود');
  assert.equal(list[0].hex, '#1d1e20');
});

t('مفيش تكرار بالاسم، والاسم مطلوب', () => {
  const first = addMarble({}, { name: 'رخام أبيض' });
  const again = addMarble(first.settings, { name: 'رخام أبيض' });
  assert.equal(again.ok, false);
  assert.equal(again.code, 'duplicate');
  const empty = addMarble({}, { name: '   ' });
  assert.equal(empty.ok, false);
  assert.equal(empty.code, 'need-name');
});

t('اللون الغلط بيتسجل فاضي مش لون مخترع', () => {
  const res = addMarble({}, { name: 'رخام رمادي', hex: 'red' });
  assert.equal(res.ok, true);
  assert.equal(marbleList(res.settings)[0].hex, '');
});

t('شيل رخامة بيسيب الباقي، والوحدة اللي عليها رخامة مشهولة بتتعرف', () => {
  let s = addMarble({}, { name: 'أسود' }).settings;
  s = addMarble(s, { name: 'أبيض' }).settings;
  const key = marbleKeyOf('أسود');
  assert.equal(marbleKnown(s, key), true);
  s = removeMarble(s, key);
  assert.equal(marbleList(s).length, 1);
  assert.equal(marbleKnown(s, key), false);
  assert.equal(marbleKnown(s, ''), true);
});

t('الكتالوج الافتراضي ما اتغيّرش بالكتابة (clone)', () => {
  const copy = cloneSettings(DEFAULT_SETTINGS);
  copy.marble.x = { name: 'تجربة' };
  assert.deepEqual(DEFAULT_SETTINGS.marble, {});
});

console.log(`\n✓ ${pass} اختبار ناجح (الرخام والخامات)`);
