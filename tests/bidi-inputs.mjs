// درس من v675: unicode-bidi:plaintext على الخانات نكّس — الأرقام في آخر الاسم
// كانت بتتقص. القاعدة: الخانات ما تتغيّرش اتجاهها، وأعمدة السعر ما تتضغطش،
// وصف الزجاج سطر واحد (اسم · سعر · سماكة · حذف) — مش عمودين.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const raw = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

assert.ok(!/unicode-bidi:\s*plaintext/.test(css), 'plaintext رجع على الخانات — بيكسر الأرقام');
assert.ok(/\.row\.nowrap\s*\{[^}]*nowrap/.test(css), 'مفيش صف من غير لف');
assert.ok(/data-glassrow/.test(app), 'صف الزجاج مش موجود');
assert.ok(/class="row nowrap"[^>]*data-glassrow/.test(app), 'صف الزجاج لسه بيلف على سطرين');
assert.ok(/flex:0 0 96px/.test(app), 'عمود سعر الزجاج مالهاش عرض ثابت');
assert.ok(/flex:0 0 72px/.test(app), 'عمود سماكة الزجاج مالهاش عرض ثابت');
console.log('\n✓ 5 اختبار ناجح (صف الزجاج سطر واحد + الخانات ما تتغيّرش)\n');
