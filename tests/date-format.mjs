// التواريخ اللي بتظهر للمستخدم بصيغة البرنامج (14 ديسمبر 2026) — مش 2026-12-14.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { arDate } from '../model.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) الصيغة نفسها
assert.equal(arDate('2026-12-14'), '14 ديسمبر 2026');
assert.equal(arDate(''), '');
assert.equal(arDate('مش تاريخ'), 'مش تاريخ');
ok('arDate بتحوّل 2026-12-14 لـ 14 ديسمبر 2026');

// ٢) مفيش تاريخ ISO بيتعرض للمستخدم من غير arDate (خانات الإدخال والـdata-attributes مستثناة)
const raw = [];
app.split('\n').forEach((l, i) => {
  if (l.includes('dmyField(') || l.includes('data-mdate') || l.includes('arDate(')) return;
  if (/esc\([a-zA-Z]+\.(date|dueDate)\)/.test(l)) raw.push(i + 1);
});
assert.deepEqual(raw, [], 'تواريخ ISO بتظهر زي ما هي في الأسطر: ' + raw.join(', '));
ok('كل تاريخ بيتعرض في الشاشات بيمر من arDate');

// ٣) خانات الإدخال لسه ISO (الشيت بيبعت تاريخ صالح للتخزين)
assert.ok(/dmyField\('dmydate0', esc\(draft\.date\)/.test(app), 'خانة التاريخ بقت مش ISO');
ok('خانات الإدخال لسه ISO');

console.log(`\n${n} اختبار ناجح (صيغة التاريخ)`);
