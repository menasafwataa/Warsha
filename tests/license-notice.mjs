// كود مدفوع بقى غير صالح: رسالة واضحة، مش رجوع صامت للمجاني
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/function licenseNotice\(\)/.test(app), 'مفيش رسالة للكود غير الصالح');
assert.ok(/st\.unverified \? t\('lic\.invalidNote'\)/.test(app), 'مفيش تمييز بين كود غير مطابق ومنتهي');
assert.ok(/licenseNotice\(\)/.test(app.slice(app.indexOf('function viewHome()'), app.indexOf('function viewHome()')+3000)), 'الرئيسية مش بتعرض الرسالة');
assert.ok(i18n.includes("'lic.invalidNote': 'الكود اللي عندك مش متطابق مع الجهاز ده"), 'المفتاح العربي ناقص');
assert.ok(i18n.includes("'lic.invalidNote': 'Your code does not match this device"), 'المفتاح الإنجليزي ناقص');
console.log('\n✓ 5 اختبار ناجح (رسالة الكود غير الصالح)\n');
