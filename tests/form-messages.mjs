// فقاعة التحقق بلغة البرنامج، مش برسالة المتصفح
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/function installFormMessages\(\)/.test(app), 'مفيش رسائل فورم');
assert.ok(/addEventListener\('invalid', \(e\) =>/.test(app), 'مفيش التقاط لـinvalid');
assert.ok(/installFormMessages\(\);/.test(app), 'الدالة مش متشغلة');
assert.ok(/setCustomValidity\(''\)/.test(app), 'الرسالة مش بتتصفّر بعد الكتابة');
const ar = i18n.split("'st.net': 'Net',")[0];
const en = i18n.split("'st.net': 'Net',")[1] || '';
assert.ok(/form\.required': '[^']*[\u0600-\u06FF]/.test(ar), 'الرسالة العربية ناقصة');
assert.ok(/form\.required': 'Please fill/.test(en), 'الرسالة الإنجليزية ناقصة');
console.log('\n✓ 5 اختبار ناجح (رسائل الفورم)\n');
