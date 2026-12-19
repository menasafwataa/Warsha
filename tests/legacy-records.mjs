// سجل قديم (اتكتب قبل وجود units/lines) لازم يفتح ويعرض ويطبع من غير ما الشاشة تقع.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { normalizeOrderRecord, normalizeInvoiceRecord } from '../model.js';

// أمر قديم زي اللي في الداتابيز: ٨ حقول، مفيش units ولا lines
const old = { id: 'o-egp', date: '2026-12-05', customerId: 'c1', total: 1000, status: 'new', currency: 'EGP', workshopId: 'w1', number: 4 };
const n = normalizeOrderRecord(old);
assert.deepEqual(n.units, [], 'units مش اتظبطت');
assert.deepEqual(n.lines, [], 'lines مش اتظبطت');
assert.deepEqual(n.extras, [], 'extras مش اتظبطت');
assert.deepEqual(n.extraLines, [], 'extraLines مش اتظبطت');
assert.deepEqual(n.stageHistory, [], 'stageHistory مش اتظبطت');
assert.equal(n.total, 1000, 'الرقم اتغيّر في الترحيل');
assert.equal(n.number, 4, 'رقم الأمر اتغيّر');
assert.equal(old.units, undefined, 'الترحيل عدّل السجل الأصلي');

// الفاتورة كمان
const inv = normalizeInvoiceRecord({ id: 'inv-egp', number: 1, total: 1000, orderId: 'o-egp' });
assert.deepEqual(inv.lines, []);
assert.deepEqual(inv.extras, []);
assert.equal(inv.total, 1000);

// أمر سليم ما بيتغيّرش
const good = normalizeOrderRecord({ id: 'x', units: [{ id: 'u1' }], lines: [{ name: 'a' }], customer: { name: 'ب' } });
assert.equal(good.units.length, 1);
assert.equal(good.lines.length, 1);

// الشاشات: مفيش `.map` على مصفوفة مش متحقق منها
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const bare = [...app.matchAll(/\b(o|order|inv)\.(units|lines)\.map\(/g)].map((m) => m[0]);
assert.deepEqual(bare, [], 'شاشة لسه بتنادي .map على مصفوفة ممكن تكون مش موجودة: ' + bare.join(', '));
assert.ok(/function migrateLegacyRecords\(\)/.test(app), 'مفيش ترحيل للسجلات القديمة');
assert.ok(/await migrateLegacyRecords\(\)/.test(app), 'الترحيل مش بيتنادى عند الفتح');
assert.ok(/const o = normalizeOrderRecord\(found\)/.test(app), 'شاشة الأمر مش بتظبط السجل قبل الرسم');
console.log('✓ اختبارات السجلات القديمة ناجحة');
