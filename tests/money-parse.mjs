// قارئ أرقام واحد: «500 ج.م» = ٥٠٠ في كل خانة فلوس
import assert from 'node:assert/strict';
import { moneyNum } from '../model.js';
import { num } from '../profiles.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const cases = [
  ['500', 500], ['500 ج.م', 500], ['٥٠٠ ج.م', 500], ['500جنيه', 500], ['500 EGP', 500],
  ['1,500', 1500], ['1،500', 1500], ['١٬٥٠٠', 1500], ['1500 ج', 1500], [' 500 ', 500],
  ['500 ج. م', 500], ['1500 L.E', 1500]
];

t('moneyNum بتقرا كل صيغ الفلوس', () => {
  for (const [input, want] of cases) {
    assert.equal(moneyNum(input), want, `«${input}» → ${moneyNum(input)} مش ${want}`);
  }
});

t('num في profiles بتقرا نفس الحاجات', () => {
  for (const [input, want] of cases) {
    assert.equal(num(input), want, `«${input}» → ${num(input)} مش ${want}`);
  }
});

t('القارئين متفقين على نفس المدخلات', () => {
  for (const [input] of cases) assert.equal(moneyNum(input), num(input), `اختلاف على «${input}»`);
});

t('المدخل الغلط لسه غلط (مش صفر)', () => {
  assert.ok(Number.isNaN(moneyNum('كلام')));
  assert.equal(num('كلام'), null);
});

t('صفر حقيقي = صفر', () => {
  assert.equal(moneyNum('0'), 0);
  assert.equal(num('0'), 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (قارئ أرقام الفلوس)`);
