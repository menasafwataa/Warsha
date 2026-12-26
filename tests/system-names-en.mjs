// أسماء النظام الافتراضية في الوضع الإنجليزي: «بنش ١» و«زجاج سنجل ٦ مم» كانت بتفضل عربي.
// مينا: أي اسم جاي من البرنامج نفسه يتترجم، وأي اسم كتبه المستخدم لأ.
import assert from 'node:assert/strict';
import { extraEnLine } from '../en-extra.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('بنش برقم بيتترجم (عربي ولاتيني)', () => {
  assert.equal(extraEnLine('بنش 1'), 'Bench 1');
  assert.equal(extraEnLine('بنش ١'), 'Bench 1');
});

ok('بنش جوه سطر مركّب بيتترجم والباقي زي ما هو', () => {
  assert.equal(extraEnLine('‎#o1 · بنش 1'), '‎#o1 · Bench 1');
});

ok('أنواع الزجاج الافتراضية بتتترجم', () => {
  assert.equal(extraEnLine('زجاج سنجل 6 mm'), 'Single glass 6 mm');
  assert.equal(extraEnLine('زجاج سيكوريت ٨ مم'), 'Toughened glass 8 mm');
  assert.equal(extraEnLine('زجاج دبل ٦+١٢+٦'), 'Double glass 6+12+6');
  assert.equal(extraEnLine('زجاج عاكس ٦ مم'), 'Reflective glass 6 mm');
});

ok('سطر زجاج مركّب بمقاسه بيتترجم من غير ما يلمس المقاس', () => {
  assert.equal(extraEnLine('زجاج سنجل 6 mm · 85.3×97.2 cm'), 'Single glass 6 mm · 85.3×97.2 cm');
});

ok('اسم كتبه المستخدم مش بيتترجم', () => {
  assert.equal(extraEnLine('اسم الورشة الحر'), null);
  assert.equal(extraEnLine('بنش المعلم'), null);
});

console.log(`\n${pass} tests passed`);
