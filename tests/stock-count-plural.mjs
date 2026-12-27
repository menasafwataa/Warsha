// رسالة الجرد بعد الحفظ: «اتسجل 1 تسوية» عربي مكسور.
// صيغة العدد بتتقال صح: تسوية واحدة / تسويتين / {n} تسويات / {n} تسوية.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { t, setLang } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/stock\.countAdj1/.test(app) && /stock\.countAdjFew/.test(app), 'الجرد لسه بيقول «اتسجل N تسوية»');
assert.ok(!/اتسجل \$\{adj\.length\} تسوية/.test(app), 'النص المكسور لسه موجود');

setLang('ar');
assert.equal(t('stock.countAdj1'), 'اتسجلت تسوية واحدة');
assert.equal(t('stock.countAdj2'), 'اتسجلت تسويتين');
assert.equal(t('stock.countAdjFew', { n: '٣' }), 'اتسجلت ٣ تسويات');
assert.equal(t('stock.countAdjMany', { n: '١٥' }), 'اتسجل ١٥ تسوية');
setLang('en');
assert.equal(t('stock.countAdj1'), '1 adjustment recorded');
assert.equal(t('stock.countAdjFew', { n: '3' }), '3 adjustments recorded');
setLang('ar');
console.log('✓ 8 اختبار ناجح (صيغة عدد التسويات)');
