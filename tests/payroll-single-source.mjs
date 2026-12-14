// الأجور والمصروفات من مصدر واحد: نفس المدخلات لكل شاشة بتعرض تكلفة شهر.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/function payrollDocs\(\)/.test(app), 'فيه payrollDocs()');
ok(/function workersSum\(\)/.test(app), 'فيه workersSum()');
ok(/function overheadOf\(month\)/.test(app), 'فيه overheadOf(month)');
ok(/function expensesOf\(month\)/.test(app), 'فيه expensesOf(month)');
ok(!/workersSummary\(state\.workers/.test(app), 'مفيش workersSummary بأقلام بإيد');
ok(!/monthlyReport\(state\.expenses/.test(app), 'مفيش monthlyReport بأقلام بإيد');
ok(!/overheadForMonth\(\{ expenses: state\.expenses/.test(app), 'مفيش overheadForMonth بأقلام بإيد');
const pd = /function payrollDocs\(\) \{([\s\S]*?)\n\}/.exec(app);
for (const k of ['workers', 'wages', 'attendance', 'expenses']) {
  ok(pd && new RegExp(k + ':').test(pd[1]), `payrollDocs بتجمع ${k}`);
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مصدر واحد للأجور والمصروفات)`);
