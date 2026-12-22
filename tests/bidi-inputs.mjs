// درس من v675: unicode-bidi:plaintext على الخانات نكّس — الأرقام في آخر الاسم
// كانت بتتقص (زجاج سيكوريت ١٠ مم ← «زجاج سيكوريت ٠»). القاعدة:
// الخانات ما تتغيّرش اتجاهها، والحل عرض أدنى + الصف بيلف.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const raw = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
// نشيل الكومنتات قبل الفحص — الكومنت بيشرح الدرس ومش قاعدة
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

assert.ok(!/unicode-bidi:\s*plaintext/.test(css), 'plaintext رجع على الخانات — بيكسر الأرقام');
assert.ok(/\.row\s*\{[^}]*flex-wrap:\s*wrap/.test(css), 'الصفوف ما بتلفّش');
assert.ok(/flex:2;min-width:170px/.test(app), 'خانة اسم الزجاج مالهاش عرض أدنى');
console.log('\n✓ 3 اختبار ناجح (الخانات ما تتغيّرش + عرض أدنى)\n');
