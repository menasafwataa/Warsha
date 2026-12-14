// كل حساب رصيد مخزون لازم ياخد نفس مجموعة المستندات. كان فيه ٥ نداءات،
// واحد بس فيهم بيقرا التحويل بين المخازن — فتحويل مخزن ما كانش بيبان في جدول الأرصدة.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/function stockDocs\(/.test(app), 'فيه دالة واحدة لتجميع مستندات المخزون');
const balCalls = (app.match(/stockBalances\(stockDocs\(/g) || []).length;
ok(balCalls >= 4, 'كل نداءات stockBalances بتاخد stockDocs', String(balCalls));
ok(!/stockBalances\(\{\s*deliveries:/.test(app), 'مفيش نداء بيكتب المستندات بإيده');
ok(/stockValuation\(stockDocs\(\)/.test(app), 'التقييم بياخد نفس المجموعة');
ok(/stockMoves\(stockDocs\(\)/.test(app), 'سجل الحركة بياخد نفس المجموعة');
const fn = /function stockDocs\(extra = \{\}\) \{([\s\S]*?)\n\}/.exec(app);
ok(!!fn, 'الدالة موجودة');
for (const k of ['deliveries', 'issues', 'offcuts', 'returns', 'adjustments', 'stockTransfers']) {
  ok(fn && new RegExp(k + ':').test(fn[1]), `stockDocs بتجمع ${k}`);
}
// ونفس الحكاية للخزنة
ok(/function treasuryDocs\(/.test(app), 'فيه treasuryDocs للخزنة');
ok((app.match(/treasuryLedger\([^)]*treasuryDocs\(\)/g) || []).length >= 2, 'الخزنة بتاخد نفس المجموعة في أكتر من مكان');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مصدر واحد لمستندات المخزون)`);
