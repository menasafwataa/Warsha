// قايمة المخازن مصدر واحد: db.js. قبل كده كانت مكتوبة بإيد في loadAll،
// وأي مخزن جديد يتنسى فيها يبقى مستند بيتكتب ومش بيتقرا بعد الريلود.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const db = readFileSync(new URL('../db.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/export const STORES = \[/.test(db), 'db.js بيصدّر STORES');
ok(/import \{[^}]*STORES[^}]*\} from '\.\/db\.js'/.test(app), 'app.js بيستورد STORES');
ok(/const names = STORES\.filter/.test(app), 'loadAll بياخد القايمة من STORES');
ok(!/const names=\['customers'/.test(app), 'مفيش قايمة مخازن مكتوبة بإيد');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (قايمة المخازن مصدر واحد)`);
