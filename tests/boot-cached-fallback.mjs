// بعد كل رفعة في دقايق الحافة (CDN) لسه ما وصلتهاش الحزمة الجديدة، والبرنامج كان
// بيقف على «التحميل واقف». القاعدة: فيه محاولة بالحزمة من غير رقم نسخة (الكاش)،
// والحرس ٢٠ ثانية مش ٨، والكلام ما يقولش للمستخدم إن فيه «نسخة قديمة».
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert.ok(/startCached\s*=\s*\(\)\s*=>\s*import\('\.\/app\.bundle(\.[0-9a-f]{8})?\.js'\)/.test(html), 'محاولة الكاش ناقصة');
assert.ok(/attempt\(2\)/.test(html), 'محاولة الكاش مش مربوطة');
assert.ok(/\},\s*20000\);/.test(html), 'الحرس لسه ٨ ثواني');
assert.ok(!/Loading is stuck/.test(html), 'كلام «التحميل واقف» رجع');
console.log('\n✓ 4 اختبار ناجح (بديل الكاش في التحميل)\n');
