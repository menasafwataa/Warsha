// v1125: زرار «توليد المستحقات في حساب الصنايعية» كان بيرمي
// «attendanceToWageEntries is not defined» — الدالة مستخدمة في app.js ومش مستوردة.
// التست ده بيمسك نفس النوع: أي دالة من attendance.js مستخدمة في app.js لازم تكون مستوردة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { attendanceToWageEntries, attendancePay } from '../attendance.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const att = readFileSync(new URL('../attendance.js', import.meta.url), 'utf8');

ok('كل دالة من attendance.js مستخدمة في app.js مستوردة', () => {
  const imp = app.match(/import\s*\{([^}]*)\}\s*from\s*'\.\/attendance\.js'/);
  assert.ok(imp, 'مفيش استيراد من attendance.js');
  const imported = imp[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop().trim()).filter(Boolean);
  const exports = [...att.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
  const body = app.replace(/import[\s\S]*?from\s*'\.\/attendance\.js';/, '');
  const missing = exports.filter((n) => new RegExp(`(?<![\\w$.])${n}\\b`).test(body) && !imported.includes(n));
  assert.deepEqual(missing, [], 'دوال مستخدمة ومش مستوردة: ' + missing.join(', '));
});

const w = { id: 'w1', name: 'أسطى', wageType: 'daily', rate: 300 };
const recs = [
  { date: '2026-12-01', workerId: 'w1', status: 'present' },
  { date: '2026-12-02', workerId: 'w1', status: 'half' },
  { date: '2026-12-03', workerId: 'w1', status: 'present', hours: 6 }
];

ok('توليد المستحقات: مبلغ الاستحقاق = مستحق الحضور', () => {
  const pay = attendancePay(w, recs, DEFAULT_SETTINGS, '2026-12');
  const entries = attendanceToWageEntries(recs, [w], DEFAULT_SETTINGS, '2026-12');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].amount, pay.amount);
  assert.equal(pay.amount, 300 + 150 + 225);
});

ok('توليد المستحقات مرتين بنفس المدخلات = نفس الناتج (مفيش مضاعفة)', () => {
  const a = attendanceToWageEntries(recs, [w], DEFAULT_SETTINGS, '2026-12');
  const b2 = attendanceToWageEntries(recs, [w], DEFAULT_SETTINGS, '2026-12');
  assert.deepEqual(a.map((e) => [e.id, e.amount]), b2.map((e) => [e.id, e.amount]));
});

console.log(`\n${pass} اختبار ناجح (استيراد دوال الحضور + توليد المستحقات)`);
