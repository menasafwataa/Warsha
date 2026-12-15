// بعد الاسترجاع من زرار الملف، الشاشة اللي واقف عليها لازم تعرض أرقام الملف اللي رجع.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i = app.indexOf("$('#restoreFile', root0).onchange");
assert.ok(i > 0);
const body = app.slice(i, i + 1400);
assert.ok(/if \(r\.ok\)[\s\S]*viewSettings\(\)/.test(body), 'شاشة الإعدادات مش بتترسم تاني بعد الاسترجاع');
assert.ok(/viewSettings\(\);\s*\n\s*const fresh = \$\('#restoreOut'\)/.test(body), 'رسالة النتيجة بتضيع بعد إعادة الرسم');
console.log('✓ الاسترجاع بيعيد رسم شاشة الإعدادات والرسالة بتفضل ظاهرة');
