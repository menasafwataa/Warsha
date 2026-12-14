// الأمر بيعمل صرف واحد بس: الدوس تاني بيستبدل المستند، ما بيضيفش خصم تاني.
import { upsertIssue } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const a = { id: 'i1', orderId: 'o1', lines: [{ bars: 4 }] };
const b = { id: 'i2', orderId: 'o1', lines: [{ bars: 4 }] };
const other = { id: 'i3', orderId: 'o2', lines: [{ bars: 2 }] };

let list = upsertIssue([], a);
ok(list.length === 1, 'أول صرف: مستند واحد');
list = upsertIssue(list, b);
ok(list.length === 1, 'تاني صرف لنفس الأمر: مستند واحد برضه', String(list.length));
ok(list[0].id === 'i2', 'والمستند الأخير هو اللي فاضل');
list = upsertIssue([...list, other], { id: 'i4', orderId: 'o1', lines: [{ bars: 4 }] });
ok(list.length === 2 && list.some((x) => x.orderId === 'o2'), 'أمر تاني ما يتلمسش');
ok(list.filter((x) => x.orderId === 'o1').length === 1, 'أمر o1 لسه مستند واحد');

// صرف → تعديل كمية الأمر → صرف تاني: مستند واحد بالكمية الجديدة
let l2 = upsertIssue([], { id: 'i10', orderId: 'o9', lines: [{ bars: 4 }] });
l2 = upsertIssue(l2, { id: 'i11', orderId: 'o9', lines: [{ bars: 7 }] });
ok(l2.length === 1, 'بعد تعديل الكمية: مستند واحد', String(l2.length));
ok(l2[0].lines[0].bars === 7, 'والكمية اللي فيه هي الجديدة (7)', String(l2[0].lines[0].bars));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (صرف واحد لكل أمر)`);
