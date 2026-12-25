// قايمة اللون لازم تقول مصدر السعر لما يكون جاي من «سعر الألوان السادة»،
// مش «السعر مش متسجل» والسطر محسوب فعلًا (كذبة على الشاشة).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('<select data-unit="${esc(u.id)}" data-field="color">');
assert.ok(start > 0, 'مفيش قايمة اللون');
const block = app.slice(start, start + 2200);

// السعر المعروض من finishPrice (بينوّر السعر الموروث) مش من pricePerM2 الخام
assert.match(block, /const fp = finishPrice\(MS\(\), u\.profileSystem, f\.name\);/, 'السعر مش من finishPrice');
assert.match(block, /const pp = plainPrice\(MS\(\), u\.profileSystem\) \|\| 0;/, 'مفيش قراية لسعر الألوان السادة');
assert.match(block, /colour\.plainRate/, 'مفيش ذكر لمصدر السعر');
assert.match(block, /curInherits/, 'اللون الحالي مش بيتحسب هل بيورث السعر');

// المفتاح موجود بالعربي والإنجليزي
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const ar = (i18n.match(/'colour\.plainRate': '([^']*)'/g) || []).length;
assert.ok(ar >= 2, 'المفتاح مش موجود بالعربي والإنجليزي: ' + ar);

// منطق الوراثة نفسه: لون سادة + سعر سادة > 0 = سعر، مش «مش متسجل»
const { finishPrice, plainPrice, finishKind } = await import('../finishes.js');
const settings = { profileSystems: { mac: { plainPricePerM2: 1025, finishes: [{ key: 'أبيض', name: 'أبيض', pricePerM2: 0 }] } } };
assert.equal(finishKind({ name: 'أبيض' }), 'plain', 'أبيض لون سادة');
assert.equal(plainPrice(settings, 'mac'), 1025);
assert.equal(finishPrice(settings, 'mac', 'أبيض'), 1025, 'سعر الأبيض = سعر الألوان السادة');

console.log('✓ colour-plain-rate: القايمة بتقول «سعر الألوان السادة» والسعر الموروث بيتعرض');
