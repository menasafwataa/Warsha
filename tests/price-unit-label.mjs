// لابل وحدة السعر من الحقل نفسه: سعر المتر المربع ما يتكتبش «للمتر»
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/const priceUnitLabel = \(field = 'pricePerM2'\)/.test(app), 'مفيش دالة لابل الوحدة');
assert.ok(!/egp\(g\.pricePerM2\) \+ ' للمتر'/.test(app), 'الزجاج لسه «للمتر» ثابت');
assert.ok(!/egp\(f\.pricePerM2\) \+ ' للمتر'/.test(app), 'التشطيبات لسه «للمتر» ثابت');
assert.ok(/priceUnitLabel\('pricePerM2'\)/.test(app), 'اللابل مش مستخدم');
assert.ok(i18n.includes("'unit.perM2': 'per m²'") && i18n.includes("'unit.perM2': '/م²'"), 'مفتاح الوحدة ناقص');
assert.ok(!/esc\(o\.customer\.(name|phone|address)/.test(app), 'أمر من غير عميل لسه بيوقع الشاشة');
console.log('\n✓ 6 اختبار ناجح (وحدة السعر)\n');
