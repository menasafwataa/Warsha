// نص زرار الكتالوج: السعر مرة واحدة. «استخدم 131.69 ج ج/متر» كان بيكرر العملة.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { t } from '../i18n.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const ar = t('cat.useRate', { p: '131.69 ج', u: 'متر' });
assert.ok(!/ج ج/.test(ar), 'العملة مكررة: ' + ar);
assert.ok(/131\.69 ج \/متر/.test(ar), 'الشكل غلط: ' + ar);
ok('نص الزرار بالعربي: ' + ar);

const en = t('cat.useRate', { p: '131.69 EGP', u: 'm' });
assert.ok(!/EGP EGP/.test(en), 'العملة مكررة في الإنجليزي: ' + en);
ok('نص الزرار بالإنجليزي: ' + en);

const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(!/cat\.useRate': '[^']*\{p\} (ج|EGP)\//.test(i18n), 'القالب بيرجع يضيف العملة بعد {p}');
ok('القالبين مش بيضيفوا عملة بعد السعر');

console.log(`\n${n} اختبار ناجح (نص سعر الكتالوج)`);
