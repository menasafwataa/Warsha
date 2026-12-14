// رصيد المورد من مصدر واحد. كان بيطلع رقمين: شاشة الموردين بتحسب المشتريات − المدفوع،
// وشاشة المورد والمساعد بيخصموا كمان مرتجعات الشراء الآجلة.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/function supplierMovesOf\(/.test(app), 'فيه supplierMovesOf()');
ok(/function supplierStOf\(/.test(app), 'فيه supplierStOf()');
ok(/function supplierBalanceOf\(/.test(app), 'فيه supplierBalanceOf()');
ok(!/supplierTotals\(s, \(state\.supplierMoves/.test(app), 'مفيش supplierTotals بأقلام بإيد');
ok(!/state\.supplierMoves\.filter/.test(app), 'مفيش فلتر موردين مكتوب بإيد');
const uses = (app.match(/supplierBalanceOf\(/g) || []).length;
ok(uses >= 2, 'supplierBalanceOf مستخدمة في الشاشة والمساعد', String(uses));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مصدر واحد لرصيد المورد)`);
