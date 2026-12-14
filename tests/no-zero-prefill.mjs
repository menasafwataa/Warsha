// خانة المبلغ الفاضية تفضل فاضية: «0» جاهز بيتقري كرقم حقيقي، ومينا اشتكى منه
// في برنامج المندوب بالحرف («9 خانات مبلغ كانت مكتوب فيها 0 جاهز»).
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const tags = [...app.matchAll(/<input\b[^>]*>/g)].map((m) => m[0]).filter((t) => /inputmode="decimal"/.test(t));
ok(tags.length > 20, 'فيه خانات أرقام كتير', String(tags.length));
const bad = tags.filter((t) => /value="0"/.test(t) || /placeholder="0"/.test(t));
ok(bad.length === 0, 'مفيش خانة رقم فيها «0» جاهز أو كـplaceholder', bad.slice(0, 3).join(' | '));
const zeroPh = [...app.matchAll(/placeholder="0"/g)].length;
ok(zeroPh === 0, 'مفيش placeholder «0» في أي مكان', String(zeroPh));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مفيش أصفار جاهزة في خانات الأرقام)`);
