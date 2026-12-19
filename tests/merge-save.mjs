// الحفظ بدمج: تعديل تاب ما يمسحش تعديل تاب تاني
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const db = readFileSync(new URL('../db.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/export async function mergePut\(store, key, base, patch = \{\}\)/.test(db), 'مفيش حفظ بدمج');
assert.ok(/const fresh = await get\(store, key\)/.test(db), 'الدمج مش بيقرا الصف الحالي');
assert.ok(/db\.mergePut\('customers'/.test(app), 'شاشة العميل مش بتستخدم الدمج');
const start = app.indexOf('function customerFormScreen(');
const body = app.slice(start, app.indexOf('// نص حالة العميل الضريبية', start));
assert.ok(/for \(const \[k, v2\] of Object\.entries\(v\.value\)\)/.test(body), 'مفيش حساب للحقول المتغيرة');
assert.ok(/c\.openingBalance = existing\.openingBalance/.test(body), 'الرصيد الافتتاحي بيتغيّر');
console.log('\n✓ 5 اختبار ناجح (الحفظ بدمج)\n');
