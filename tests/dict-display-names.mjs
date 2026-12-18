// أسماء الأوضاع والفتحات والألوان: مفتاح ثابت + اسم مترجم للعرض، والقيمة المخزّنة ما تتغيّرش
import assert from 'node:assert/strict';
import { t, hasKey } from '../i18n.js';
import { ROOM_SHAPES, OPENING_KINDS } from '../rooms.js';
import { BUNDLED_FINISHES } from '../finishes.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const ARABIC = /[\u0600-\u06FF]/;

ok('المفاتيح المخزّنة زي ما هي (الترجمة للعرض بس)', () => {
  assert.deepEqual(ROOM_SHAPES.map((s) => s.key), ['rect', 'L', 'penta', 'slanted']);
  assert.deepEqual(OPENING_KINDS.map((s) => s.key), ['window', 'door', 'column', 'balcony']);
  assert.deepEqual(BUNDLED_FINISHES.map((f) => f.key), ['white', 'grey', 'black', 'silver', 'beige', 'brown', 'wood', 'gold']);
  // الاسم العربي المخزّن ما اتغيّرش — اللون بيتبعت للمخزون بالاسم ده
  assert.equal(BUNDLED_FINISHES.find((f) => f.key === 'grey').name, 'رصاصي');
  assert.equal(BUNDLED_FINISHES.find((f) => f.key === 'gold').name, 'ذهبي');
});

ok('كل شكل أوضة ليه اسم إنجليزي من غير حرف عربي', () => {
  for (const s of ROOM_SHAPES) {
    const key = 'room.shape.' + s.key;
    assert.ok(hasKey(key, 'en'), key);
    assert.ok(!ARABIC.test(t(key, null, 'en')), key + ' => ' + t(key, null, 'en'));
    assert.equal(t(key, null, 'ar'), s.name);
  }
});

ok('كل نوع فتحة ليه اسم إنجليزي', () => {
  for (const k of OPENING_KINDS) {
    const key = 'room.opening.' + k.key;
    assert.ok(hasKey(key, 'en'), key);
    assert.ok(!ARABIC.test(t(key, null, 'en')), key);
    assert.equal(t(key, null, 'ar'), k.name);
  }
});

ok('كل لون جاهز ليه اسم إنجليزي', () => {
  for (const f of BUNDLED_FINISHES) {
    const key = 'finish.' + f.key;
    assert.ok(hasKey(key, 'en'), key);
    const en = t(key, null, 'en');
    assert.ok(!ARABIC.test(en), key + ' => ' + en);
    assert.equal(t(key, null, 'ar'), f.name);
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (أسماء العرض: مفتاح ثابت + ترجمة للعرض)`);
